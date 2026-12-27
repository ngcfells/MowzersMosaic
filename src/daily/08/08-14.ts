/** Creamsicle Day: the tiles are poured in moulds, a stick is put in each, and they are pulled out in one go; a sunset is licked down, orange, cream, to a stick with a riddle on it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [melts, sticks, chills, pulls] = [200, 1900, 2700, 4200];
    const across = Math.max(3, Math.min(5, Math.round(width / 100)));
    const wide = width / across;
    const tall = height * 0.780;
    const y = top + height * 0.200 + tall / 2;
    const row = Math.max(1, Math.ceil(b.rows * 0.500));
    // A tile is liquid as soon as it is orange. It runs to the mould under it.
    for (const tile of b.tiles) {
      const own = b.random();
      const juice = cover(tile, `inset:-1px;background:${own < 0.500 ? '#ff9434' : '#ffa444'};border-radius:18%`);
      track(juice, [[melts + own * 250, { o: 0 }], [melts + own * 250 + 200, { o: 1 }]]);
      const mould = Math.min(across - 1, Math.floor((tile.x - left) / wide));
      const cx = left + (mould + 0.500) * wide;
      const at = melts + 350 + ((b.rows - 1 - tile.row) / b.rows) * 900 + own * 120;
      track(tile.el, [[at, { x: 0, y: 0 }, IN], [at + 260, { x: (cx - tile.x) * 0.800, y: (top + height * 0.180 - tile.y) * 0.600 + b.size * 0.400, sx: 0.500, sy: 1.500 }, IN], [at + 450, { x: cx - tile.x, y: y - tile.y, sx: 0.250, sy: 1.800 }], [at + 460, { o: 0 }]]);
    }
    for (const mould of range(across, (index) => index)) {
      const cx = left + (mould + 0.500) * wide;
      const [mw, mh] = [wide * 0.800, tall * 0.900];
      const shape = 'M8 4 H92 V154 C92 172 84 177 70 177 H30 C16 177 8 172 8 154 Z';
      const id = `d0814-${mould}`;
      const ice = b.prop(`<svg viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true" overflow="visible"><defs><clipPath id="${id}"><path d="${shape}" transform="translate(0 180) scale(1 -1)"/></clipPath></defs><g clip-path="url(#${id})"><path class="fill" d="M0 0 H100 V190 H0 Z" fill="#ff9434"/><path class="fill" d="M24 0 H40 V190 H24 Z" fill="#ffc07c"/></g><path class="rim" d="${shape}" transform="translate(0 180) scale(1 -1)" fill="none" stroke="#a84c0c" stroke-width="3" vector-effect="non-scaling-stroke" opacity="0"/></svg>`, cx, y, mw, mh);
      ice.style.zIndex = '4';
      ice.querySelectorAll('.fill').forEach((fill) => fill.animate([{ transform: 'translateY(190px)' }, { transform: 'translateY(0)' }], { delay: melts + 650, duration: 1100, fill: 'both' }));
      ice.querySelector('.rim')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: chills + 300, duration: 300, fill: 'both' });
      const box = b.prop(`<svg viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true"><path d="M3 178 V26 C3 8 12 2 28 2 H72 C88 2 97 8 97 26 V178 Z" fill="#a8dcf0" fill-opacity="0.150" stroke="#4c84a0" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M14 60 V140" stroke="#fff" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, cx, y, mw * 1.120, mh * 1.050);
      box.style.zIndex = '5';
      const stick = b.prop('<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10 C3 0 17 0 17 10 V98 H3 Z" fill="#f0d4a0" stroke="#7c5424" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>', cx, y + mh / 2 + mh * 0.060, mw * 0.230, mh * 0.400);
      stick.style.zIndex = '3';
      const at = sticks + mould * 110;
      // The moulds stand on their heads; so in go the sticks from below, and down it all comes.
      const go = pulls + 0;
      track(box, [[melts, { o: 0, y: height * 0.300 }, OUT], [melts + 400, { o: 1, y: 0 }], ...range(8, (one): Key => [chills + 100 + one * 80, { x: one % 2 ? 2 : -2 }]), [chills + 760, { x: 0 }], [go, { y: 0 }, OUT], [go + 300, { y: -mh * 0.140 }, OUT], [go + 900, { y: -b.view.height * 0.900 }]]);
      track(stick, [[at, { y: b.view.height * 0.600 }, OUT], [at + 330, { y: -mh * 0.040 }, SOFT], [at + 430, { y: 0 }], [go + 250, { y: 0 }, IN], [go + 1100, { y: b.view.height }]]);
      track(ice, [[melts + 600, { o: 0 }], [melts + 601, { o: 1 }], [go + 250, { y: 0 }, IN], [go + 1100, { y: b.view.height }]]);
      b.say('tok', at + 320);
    }
    for (const one of range(12, (index) => index)) { const flake = b.prop(svg('0 0 20 20', '<path d="M10 1 V19 M2 5 L18 15 M18 5 L2 15" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M10 1 V19 M2 5 L18 15 M18 5 L2 15" stroke="#8cc8e4" stroke-width="1.200" stroke-linecap="round"/>'), left + ((one * 0.755) % 1) * width, top + ((one * 0.570) % 1) * height, b.size * 0.800); flake.style.zIndex = '7'; const at = chills + one * 70; track(flake, [[at, { s: 0, o: 0 }], [at + 150, { s: 1.200, o: 1 }], [at + 700, { s: 0.800, r: 90 }], [at + 900, { o: 0 }]]); }
    b.say('splash', melts + 700);
    b.say('snow', chills + 100);
    b.say('squeak', pulls + 100);
    b.say('pop', pulls + 350);
    if (row > bottom) b.say('tok', 0);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c4c94, #e8748c 60%, #ffb46c)');
    const L = '#4c2444';
    // On the horizon, where the sun goes down, it goes down on a stick.
    const seaTop = p.floor - h * 0.210;
    const wide = h * 0.300;
    const foot = p.floor - h * 0.170;
    const licks = [1500, 2350, 3200, 4050, 4900, 5750, 6400];
    const gone = 7000;
    const outer = 'M6 176 V36 C6 14 16 6 30 6 H70 C84 6 94 14 94 36 V176 C94 182 90 184 86 184 H14 C10 184 6 182 6 176 Z';
    const inner = 'M20 170 V42 C20 26 26 20 36 20 H64 C74 20 80 26 80 42 V170 Z';
    const body = wide * (phone ? 1.050 : 1.350);
    const pop = p.prop(`<svg viewBox="0 0 100 240" preserveAspectRatio="none" aria-hidden="true" overflow="visible"><defs><clipPath id="d0814-ice"><path class="cut" d="M-20 -20 H120 V260 H-20 Z"/></clipPath><clipPath id="d0814-cream"><path class="core" d="M-20 -20 H120 V260 H-20 Z"/></clipPath></defs><path d="M40 60 C40 50 60 50 60 60 V232 C60 240 40 240 40 232 Z" fill="#f0d4a0" stroke="${L}" stroke-width="3"/><g clip-path="url(#d0814-cream)"><path d="${inner}" fill="#fff4dc" stroke="${L}" stroke-width="3"/></g><g clip-path="url(#d0814-ice)"><path d="${outer}" fill="#ff9434" stroke="${L}" stroke-width="3.400"/><path d="M34 24 V166 M66 24 V166" stroke="#d8701c" stroke-width="5" stroke-linecap="round"/><path d="M18 40 V120" stroke="#ffd4a0" stroke-width="6" stroke-linecap="round"/></g></svg>`, mid, body, wide * 2.160, foot + h * 0.120);
    pop.style.zIndex = '2';
    // Each lick takes some of the orange; under it the cream is a little higher, for a little longer.
    const cut = pop.querySelector('.cut')!;
    const core = pop.querySelector('.core')!;
    const steps = (levels: readonly number[]) => [{ transform: 'translateY(0)', offset: 0 }, ...licks.flatMap((at, index) => [{ transform: `translateY(${index ? levels[index - 1]! : 0}px)`, offset: (at + 60) / 10000 }, { transform: `translateY(${levels[index]!}px)`, offset: (at + 420) / 10000 }]), { transform: `translateY(${levels.at(-1)!}px)`, offset: 1 }];
    cut.animate(steps([50, 82, 118, 152, 210, 210, 210]), { duration: 10000, fill: 'both' });
    core.animate(steps([0, 40, 62, 96, 130, 172, 210]), { duration: 10000, fill: 'both' });
    // The light goes with it.
    const dusk = p.sky('linear-gradient(#1c1c4c, #4c3c84 70%)');
    dusk.style.isolation = 'isolate';
    track(dusk, [[0, { o: 0 }], ...licks.map((at, index): Key => [at + 300, { o: ((index + 1) / licks.length) * 0.920 }])]);
    const stars = p.sky('transparent');
    stars.style.isolation = 'isolate';
    stars.innerHTML = range(phone ? 18 : 40, (one) => `<div style="position:absolute;left:${(((one * 0.755) % 1) * 100).toFixed(1)}%;top:${(((one * 0.570) % 1) * 70).toFixed(1)}%;width:${3 + (one % 3)}px;height:${3 + (one % 3)}px;border-radius:50%;background:#fff8dc"></div>`).join('');
    track(stars, [[4500, { o: 0 }], [gone, { o: 1 }]]);
    const sea = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 ${range(10, () => 'q10 -7 20 0 t20 0').join(' ')} V60 H0 Z" fill="#54407c" stroke="#ffb46c" stroke-width="2" vector-effect="non-scaling-stroke"/>${range(9, (one) => `<path d="M${172 + ((one * 23) % 56)} ${12 + one * 5} h${14 + ((one * 7) % 15)}" stroke="#ffa45c" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke" class="glint"/>`).join('')}</svg>`, mid, w * 1.200, p.floor - seaTop);
    sea.style.zIndex = '3';
    track(sea, range(14, (one): Key => [one * 740, { x: one % 2 ? h * 0.024 : -h * 0.024 }, SOFT]));
    sea.querySelectorAll('.glint').forEach((glint) => glint.animate([{ opacity: 1 }, { opacity: 1, offset: 0.300 }, { opacity: 0.150, offset: 0.700 }, { opacity: 0.150 }], { duration: 10000, fill: 'both' }));
    // Who licks a sunset? They sit on the shore and take turns. The tongue has to be very long.
    const big = h * (phone ? 0.260 : 0.320);
    for (const side of [-1, 1] as const) {
      const x = mid + side * (phone ? Math.min(w * 0.500 - big * 0.340, body * 0.500 + big * 0.420) : body * 0.500 + big * 0.700);
      const paint = side < 0 ? 0 : 5;
      const mine = licks.filter((_, index) => index % 2 === (side < 0 ? 0 : 1));
      const cat = p.prop(catSitSvg(paint, 'happy'), x, big * 0.780, big, p.floor - h * 0.020);
      cat.style.zIndex = '5';
      const mouth = { x, y: p.floor - h * 0.020 - big * (1 - 27 / 64) };
      const long = h * 0.200;
      const tongue = p.prop(`<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7 H82 C104 7 104 21 82 21 H0 Z" fill="#ff7c98" stroke="${L}" stroke-width="2.400" vector-effect="non-scaling-stroke"/><path d="M4 14 H76" stroke="#c84c6c" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, mouth.x + long / 2, long, h * 0.034, mouth.y + h * 0.017);
      tongue.style.zIndex = '6';
      tongue.style.transformOrigin = '0 50%';
      // Up along the side of it, and over the edge that is left.
      const levels = [0.980, 0.860, 0.730, 0.600, 0.460, 0.330, 0.220];
      const to = (level: number) => { const [dx, dy] = [mid + side * body * 0.330 - mouth.x, foot + h * 0.120 - wide * 2.160 * level - mouth.y]; return { r: (Math.atan2(dy, dx) * 180) / Math.PI, sx: Math.hypot(dx, dy) / long }; };
      // On our right it points to the left: over the top, so the angle is kept above it.
      const over = (level: number) => { const pose = to(level); return { ...pose, r: side > 0 && pose.r > 0 ? pose.r - 360 : pose.r }; };
      track(tongue, [[0, { o: 0, sx: 0, r: over(levels[licks.indexOf(mine[0]!)]!).r }], ...mine.flatMap((at): Key[] => { const level = levels[licks.indexOf(at)]!; const [low, high] = [over(level - 0.130), over(level)]; return [[at - 181, { o: 0, sx: 0, r: low.r }], [at - 180, { o: 1 }, OUT], [at + 40, low, SOFT], [at + 380, high, IN], [at + 560, { sx: 0 }], [at + 561, { o: 0 }]]; })]);
      track(cat, [[200, { x: side * w * 0.500 }, OUT], [900, { x: 0 }], ...mine.flatMap((at): Key[] => [[at - 200, { r: 0, sy: 1 }, SOFT], [at + 40, { r: -side * 6 }, SOFT], [at + 380, { r: -side * 2, sy: 1.050 }, SOFT], [at + 600, { r: 0, sy: 1 }]]), [gone + 100, { r: 0 }], [gone + 700, { r: side * 4 }, SOFT], [8800, { r: side * -4 }, SOFT], [9500, { r: side * 4 }]]);
      for (const [index, at] of mine.entries()) p.voice('smack', at + 400, side < 0 ? 0.900 : 1.150, index % 2 ? 0.450 : 0.600);
    }
    // What is black, and white, and asleep all over? Turn the stick round.
    const read = p.prop(svg('0 0 300 60', `<path d="M30 4 H270 C304 4 304 56 270 56 H30 C-4 56 -4 4 30 4 Z" fill="#f0d4a0" stroke="${L}" stroke-width="3.600"/><path d="M34 14 H262 M40 46 H270" stroke="#e0bc80" stroke-width="2.600" stroke-linecap="round"/><g fill="none" stroke="#7c4c24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M64 36 C54 36 52 22 62 20 L62 12 L70 18 H80 L88 12 V22 C96 26 94 36 86 36 Z"/><path d="M69 26 v1 M81 26 v1"/><path d="M112 30 h14 M119 23 v14"/><path d="M146 38 V22 C146 16 166 16 166 22 V38 M142 38 H170 M156 17 v-4"/><path d="M190 26 h14 M190 34 h14"/></g><path d="M224 22 C224 12 244 12 243 23 C242 30 234 29 234 36" fill="none" stroke="#e8504c" stroke-width="5" stroke-linecap="round"/><circle cx="234" cy="45" r="3.200" fill="#e8504c"/>`), mid, Math.min(w * 0.880, h * 0.900), Math.min(w * 0.176, h * 0.180), p.floor - h * 0.500);
    read.style.zIndex = '6';
    track(read, [[gone + 200, { s: 0.200, r: -90, y: h * 0.200, o: 0 }], [gone + 201, { o: 1 }, OUT], [gone + 800, { s: 1.060, r: 4, y: 0 }, SOFT], [gone + 1000, { s: 1, r: 0 }], [8900, { r: 0 }, SOFT], [9200, { r: -3 }, SOFT], [9600, { r: 3 }]]);
    track(pop, [[gone + 100, { o: 1 }], [gone + 300, { o: 0, y: -h * 0.060 }]]);
    p.say('hum', 200);
    p.say('swish', gone + 250);
    p.voice('snicker', 8700);
  }],
  show: { shapes: ['drop', 'star', 'dot'], colors: ['#ff9434', '#fff4dc', '#e8748c', '#5c4c94'] },
};
export default day;
