/** International Cat Day: a great cat asleep under the board rolls over, stretches from edge to edge, and shakes itself; cats of all lands pass a ball of yarn round the globe until it is wrapped like a gift. */
import { IN, OUT, SOFT, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [rolls, stretch, shakes, off] = [1300, 2600, 3900, 5000];
    const paint = 0;
    const wide = width * 0.960;
    // It has been there all the time. That is where the warm spots come from.
    const asleep = b.prop(curledCat(paint), b.mid.x, b.mid.y + height * 0.060, wide, wide * 0.500, true);
    asleep.style.zIndex = '1';
    const lump = (x: number, y: number, wideness: number, tallness: number) => Math.max(0, 1 - Math.hypot(x / wideness, y / tallness));
    for (const tile of b.tiles) {
      const own = b.random();
      const [fx, fy] = [tile.dx / (width / 2), tile.dy / (height / 2)];
      const under = lump(tile.dx, tile.dy - height * 0.060, wide * 0.520, wide * 0.340);
      const breath = (deep: number): Pose3 => ({ y: -under * b.size * deep, s: 1 + under * 0.090 * deep });
      const at = shakes + 80 + own * 700;
      const side = own < 0.500 ? -1 : 1;
      const roll = Math.sin(fx * Math.PI) * height * 0.020;
      track(tile.el, [
        [100, { y: 0, s: 1 }, SOFT], [500, breath(1), SOFT], [900, breath(0.300), SOFT], [rolls, breath(1.200), SOFT],
        // Over it goes, and so does everything that lies on it.
        [rolls + 350, { ...breath(1.500), x: -b.size * under * 0.900, r: -9 * under }, SOFT], [rolls + 750, { ...breath(1.500), x: b.size * under * 0.700, r: 8 * under }, SOFT], [rolls + 1100, { ...breath(0.600), x: 0, r: 0 }],
        [stretch, { ...breath(0.600) }, OUT], [stretch + 500, { x: fx * b.size * 0.500, y: fy * b.size * 0.300 - (1 - Math.abs(fy)) * b.size * 0.500 + roll, s: 1.040 }, SOFT], [shakes - 200, { x: fx * b.size * 0.400 }],
        [at, { x: fx * b.size * 0.400 + (own - 0.500) * b.size * 0.500, r: own * 20 - 10 }, OUT], [at + 330, { x: side * b.view.width * (0.150 + own * 0.150), y: -height * (0.150 + own * 0.200), r: side * 160 }, IN], [Math.min(5560, at + 950), { x: side * b.view.width * (0.300 + own * 0.200), y: b.view.height * 0.900, r: side * 400 }],
      ]);
    }
    const long = Math.min(width * 1.100, b.view.width * 0.960);
    track(asleep, [[100, { sy: 1 }, SOFT], [500, { sy: 1.060 }, SOFT], [900, { sy: 1 }, SOFT], [rolls, { sy: 1.060 }, SOFT], [rolls + 350, { r: -8 }, SOFT], [rolls + 750, { r: 8 }, SOFT], [rolls + 1100, { r: 0 }], [stretch + 200, { o: 1 }], [stretch + 201, { o: 0 }]]);
    const awake = b.prop(sideSvg(paint), b.mid.x, b.mid.y + height * 0.060, long, long * 0.600, true);
    awake.style.zIndex = '1';
    // A shake begins at the nose and is over at the tail, and nothing stays on.
    track(awake, [[stretch + 200, { o: 0, sx: 0.750, sy: 0.700 }], [stretch + 201, { o: 1 }, OUT], [stretch + 700, { sx: 1.080, sy: 0.780 }, SOFT], [shakes - 200, { sx: 1.080, sy: 0.780 }, SOFT], [shakes, { sx: 1, sy: 1 }], ...range(14, (one): Key => [shakes + 50 + one * 62, { r: (one % 2 ? 5 : -5) * (1 - one / 18), x: one % 2 ? 5 : -5 }]), [off - 60, { r: 0, x: 0 }], [off, {}, IN], [5560, { x: b.view.width * 0.600 + long, y: -height * 0.040 }]]);
    b.voice('purr', 200, 0.600, 0.800);
    b.voice('trill1', stretch + 100, 0.700, 0.800);
    b.say('rumble', shakes);
    b.say('rattle', shakes + 200, shakes + 600);
    b.say('scuttle', off);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 55%, #7cc8f0, #3c5cac)');
    for (const one of range(phone ? 16 : 30, (index) => index)) p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" fill="#fff" opacity="0.700"/></svg>', w * ((one * 0.755) % 1), h * (0.010 + (one % 3) * 0.004), h * (0.010 + (one % 3) * 0.004), p.floor - h * ((one * 0.570) % 1) * 0.960);
    const round = Math.min(h * 0.440, w * 0.560);
    const cy = p.floor - h * 0.450;
    const [comes, starts, ties] = [200, 1500, 7600];
    // The one thing all of them have in common, apart from the rest.
    const globe = p.prop(svg('0 0 200 200', `<defs><clipPath id="d0808-globe"><circle cx="100" cy="100" r="95"/></clipPath></defs><circle cx="100" cy="100" r="96" fill="#4ca8e0" stroke="#1c3c6c" stroke-width="5"/><g clip-path="url(#d0808-globe)"><g class="lands" fill="#7ccc5c" stroke="#2c6c2c" stroke-width="2.600" stroke-linejoin="round">${[0, 260].map((dx) => `<path transform="translate(${dx} 0)" d="M8 40 C30 20 62 30 70 46 C82 60 60 74 52 84 C60 96 78 104 74 124 C70 150 54 170 48 178 C40 160 34 130 36 112 C24 96 4 80 8 40 Z M108 36 C130 20 170 18 210 30 C234 40 226 62 208 68 C196 84 184 84 176 74 C164 72 156 78 160 92 C164 118 148 150 138 152 C126 146 128 118 116 104 C98 98 98 52 108 36 Z M200 116 C216 106 236 114 234 130 C228 144 204 142 200 116 Z"/>`).join('')}</g></g><circle cx="100" cy="100" r="96" fill="none" stroke="#1c3c6c" stroke-width="5"/>`), mid, round, round, cy + round / 2);
    globe.style.zIndex = '3';
    globe.querySelector('.lands')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-260px)' }], { duration: 7000, iterations: 2 });
    track(globe, [[0, { s: 0 }, OUT], [500, { s: 1.050 }, SOFT], [650, { s: 1 }]]);
    // Round it, in what each of them wears at home when there is something to celebrate.
    const cats = 8;
    const tall = round * (phone ? 0.400 : 0.440);
    const wears = [
      '<path d="M12 11 C12 -2 38 -2 38 11 Z" fill="#c8302c" stroke="#3c0c0c" stroke-width="1.700"/><path d="M10 11 H40" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="-1" r="3" fill="#fff" stroke="#3c0c0c" stroke-width="1.200"/>',
      '<path d="M3 11 L25 -6 L47 11 C38 15 12 15 3 11 Z" fill="#f0d08c" stroke="#5c3c10" stroke-width="1.700" stroke-linejoin="round"/><path d="M14 6 L36 6" stroke="#5c3c10" stroke-width="1" opacity="0.600"/>',
      '<path d="M2 11 C8 6 14 8 15 9 C15 -5 35 -5 35 9 C36 8 42 6 48 11 C38 17 12 17 2 11 Z" fill="#e8b04c" stroke="#5c3c10" stroke-width="1.700" stroke-linejoin="round"/><path d="M15 7 C21 10 29 10 35 7" fill="none" stroke="#d8443c" stroke-width="2.600"/>',
      `${range(6, (one) => `<ellipse cx="${13 + one * 4.800}" cy="${8 - Math.sin((one / 5) * Math.PI) * 4}" rx="3.600" ry="3.600" fill="${['#ff6c8c', '#ffd84c', '#fff'][one % 3]!}" stroke="#4c1c2c" stroke-width="1.100"/>`).join('')}`,
      '<path d="M13 10 C15 2 35 0 39 9 C32 13 18 13 13 10 Z" fill="#34508c" stroke="#101c34" stroke-width="1.700" stroke-linejoin="round"/><path d="M26 2 v-3" stroke="#101c34" stroke-width="2" stroke-linecap="round"/>',
      '<path d="M11 11 C10 2 18 -4 25 -4 C32 -4 40 2 39 11 C32 7 18 7 11 11 Z" fill="#f4a42c" stroke="#5c3404" stroke-width="1.700" stroke-linejoin="round"/><path d="M14 6 C22 0 30 0 36 6 M17 1 C24 5 30 4 34 0" fill="none" stroke="#fff0c0" stroke-width="1.800"/><circle cx="25" cy="3" r="2.400" fill="#4cb0a0" stroke="#5c3404" stroke-width="1"/>',
      '<path d="M12 10 C10 -6 40 -6 38 10 Z" fill="#8c6c54" stroke="#2c1c10" stroke-width="1.700"/><path d="M9 10 C14 5 36 5 41 10 C38 14 12 14 9 10 Z" fill="#e4d4bc" stroke="#2c1c10" stroke-width="1.600"/>',
      '<path d="M4 11 C10 8 40 8 46 11 C38 15 12 15 4 11 Z M15 9 V-1 C20 -4 30 -4 35 -1 V9 Z" fill="#4c8c4c" stroke="#143c14" stroke-width="1.700" stroke-linejoin="round"/><path d="M34 2 L40 -7" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
    ];
    const paints = [5, 0, 4, 2, 3, 6, 1, 0];
    const turns = 3;
    const each = (ties - starts) / (turns * cats);
    const where = (one: number, far: number) => { const a = (one / cats) * Math.PI * 2; return { x: mid + Math.sin(a) * far, y: cy - Math.cos(a) * far }; };
    for (const one of range(cats, (index) => index)) {
      const spot = where(one, round / 2 + tall * 0.420);
      const cat = p.prop(`<div style="width:100%;height:100%;transform:rotate(${one * 45}deg)">${catSitSvg(paints[one]!, 'happy').replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ').replace(/<\/svg>$/, `${wears[one]!}</svg>`)}</div>`, spot.x, tall * 0.780, tall, spot.y + tall / 2);
      cat.style.zIndex = '2';
      const out = where(one, 1);
      const [ux, uy] = [out.x - mid, out.y - cy];
      const from = comes + 300 + one * 110;
      // A little hop outwards when it comes by.
      const hops: Key[] = range(turns, (turn): Key[] => { const at = starts + (turn * cats + one) * each; return [[at - 110, { x: 0, y: 0 }, OUT], [at + 30, { x: ux * tall * 0.140, y: uy * tall * 0.140 }, IN], [at + 180, { x: 0, y: 0 }]]; }).flat();
      track(cat, [[from, { x: -ux * tall, y: -uy * tall, o: 0 }], [from + 1, { o: 1 }, OUT], [from + 260, { x: 0, y: 0 }], ...hops.filter(([at]) => at > from + 260), [ties + 500, { x: 0, y: 0 }, OUT], [ties + 680, { x: ux * tall * 0.200, y: uy * tall * 0.200 }, IN], [ties + 860, { x: 0, y: 0 }, OUT], [ties + 1200, { x: ux * tall * 0.200, y: uy * tall * 0.200 }, IN], [ties + 1380, { x: 0, y: 0 }]]);
    }
    // The ball gets smaller, and the parcel gets done.
    const yarn = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="17" fill="#ff5c84" stroke="#6c1434" stroke-width="2.600"/><path d="M6 14 C16 10 28 14 36 24 M5 22 C14 18 26 24 31 33 M14 5 C22 8 32 14 37 18 M10 32 C16 26 14 12 20 4" fill="none" stroke="#ffb0c4" stroke-width="2.400" stroke-linecap="round"/>'), mid, h * 0.090, h * 0.090, cy + h * 0.045);
    yarn.style.zIndex = '5';
    const ball = round / 2 + tall * 0.200;
    track(yarn, [[starts - 500, { x: 0, y: -h * 0.700, o: 0 }], [starts - 499, { o: 1 }, IN], ...range(turns * cats + 1, (step): Key => { const spot = where(step, ball + (step % 2 ? 1 : 0) * 1); return [starts + step * each, { x: spot.x - mid, y: spot.y - cy, r: step * 90, s: 1 - (step / (turns * cats)) * 0.600 }]; }), [ties + 200, { x: 0, y: -round * 0.420, s: 0.100 }], [ties + 201, { o: 0 }]]);
    const bands = ['M4 88 C50 112 150 112 196 88', 'M12 60 C70 108 150 150 178 154', 'M188 60 C130 108 50 150 22 154', 'M88 4 C112 50 112 150 88 196', 'M60 12 C108 70 150 150 154 178', 'M140 12 C92 70 50 150 46 178'];
    const wraps = p.prop(svg('0 0 200 200', bands.map((d) => `<path class="under" d="${d}" pathLength="100" fill="none" stroke="#6c1434" stroke-width="9" stroke-dasharray="0 101"/><path class="over" d="${d}" pathLength="100" fill="none" stroke="#ff5c84" stroke-width="5.400" stroke-dasharray="0 101"/>`).join('')), mid, round, round, cy + round / 2);
    wraps.style.zIndex = '4';
    for (const kind of ['.under', '.over']) wraps.querySelectorAll(kind).forEach((line, index) => line.animate([{ strokeDasharray: '0 101', opacity: 0 }, { strokeDasharray: '1 101', opacity: 1, offset: 0.020 }, { strokeDasharray: '100 101', opacity: 1 }], { delay: starts + 300 + index * ((ties - starts) / 6.300), duration: 800, fill: 'both' }));
    const { line } = catCoat(0);
    const bow = p.prop(svg('0 0 120 80', `<path d="M60 40 C40 4 4 6 8 34 C10 58 44 54 60 40 C76 54 110 58 112 34 C116 6 80 4 60 40 Z" fill="#ff5c84" stroke="#6c1434" stroke-width="4" stroke-linejoin="round"/><path d="M56 44 L34 76 L48 74 M64 44 L86 76 L72 74" fill="none" stroke="#6c1434" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M56 44 L34 76 L48 74 M64 44 L86 76 L72 74" fill="none" stroke="#ff5c84" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="60" cy="40" r="10" fill="#ff8cac" stroke="${line}" stroke-width="3.600"/>`), mid, round * 0.560, round * 0.373, cy + round * 0.160);
    bow.style.zIndex = '6';
    track(bow, [[ties + 180, { s: 0 }, OUT], [ties + 480, { s: 1.250 }, SOFT], [ties + 640, { s: 0.950 }, SOFT], [ties + 780, { s: 1 }]]);
    p.voice('meow1', starts, 1, 0.500);
    p.voice('meow3', starts + each * 5, 0.900, 0.500);
    p.voice('kitten1', starts + each * 10, 1, 0.500);
    p.voice('meow4', starts + each * 15, 1.100, 0.500);
    p.voice('trill2', starts + each * 20, 1, 0.500);
    p.say('squeak', ties + 200);
    p.say('jingle', ties + 500);
    p.voice('purr', ties + 900);
  }],
  show: { shapes: ['paw', 'heart', 'star'], colors: ['#ff5c84', '#7ccc5c', '#4ca8e0', '#ffd84c'] },
};
interface Pose3 { y: number; s: number }
export default day;
