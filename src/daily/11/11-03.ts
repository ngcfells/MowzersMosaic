/** World Jellyfish Day: the tiles pulse, go clear, trail threads, and rise with the slow beat of a bell; jellies in the dark are chandeliers in a sunken ballroom, and the crabs lead the dance. */
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#1c3c64';
const picture = (name: string) => `<img src="sprites/${name}.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">`;
/** A jelly, 60 x 90: a bell with a frill, four arms and some threads. */
const jelly = (tone: string, pale: string) => `<g class="arms">${[17, 25, 35, 43].map((x, one) => `<path d="M${x} 32 C${x - 7} 44 ${x + 7} 54 ${x} 66 C${x - 5} 74 ${x + 4} 80 ${x} ${84 + (one % 2) * 5}" fill="none" stroke="${tone}" stroke-width="${one % 3 ? 5 : 2.600}" stroke-linecap="round" opacity="0.750"/>`).join('')}</g><g class="bell" style="transform-origin:30px 30px"><path d="M4 32 C2 -6 58 -6 56 32 C52 38 48 30 43 34 C39 38 34 30 30 34 C26 38 21 30 17 34 C12 38 8 30 4 32 Z" fill="${tone}" fill-opacity="0.620" stroke="${pale}" stroke-width="2.400" stroke-linejoin="round"/><path d="M14 20 C16 10 24 6 30 6" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" opacity="0.800"/><path d="M22 26 C22 18 38 18 38 26" fill="none" stroke="${pale}" stroke-width="2.400" stroke-linecap="round"/></g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [beats, clears, rises] = [250, 1200, 2100];
    const beat = 620;
    const sea = b.prop('', b.mid.x, b.mid.y, width, height, true);
    sea.style.cssText += ';background:linear-gradient(#2c74b4, #14305c);border-radius:6px;z-index:1';
    track(sea, [[0, { o: 1 }], [4900, { o: 1 }], [5450, { o: 0 }]]);
    const tones = [['#f48cc4', '#fcd4ec'], ['#8cb4fc', '#dcecfc'], ['#b48cf4', '#e4d4fc'], ['#fcb48c', '#fce4d4'], ['#7ce4d4', '#d4fcf4']];
    for (const tile of b.tiles) {
      const own = b.random();
      const [tone, pale] = tones[(tile.row * 2 + tile.col * 3) % 5]!;
      const at = clears + own * 700;
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 500, fill: 'both' }));
      const it = cover(tile, 'inset:-6% -2% -44% -2%', `<svg viewBox="0 0 60 92" style="display:block;width:100%;height:100%" overflow="visible" aria-hidden="true">${jelly(tone!, pale!)}</svg>`);
      track(it, [[at, { o: 0 }], [at + 400, { o: 1 }]]);
      const wait = rises + own * 250;
      it.querySelector('.bell')!.animate([{ transform: 'scale(1, 1)', easing: OUT }, { transform: 'scale(0.780, 1.140)', offset: 0.350, easing: SOFT }, { transform: 'scale(1.080, 0.940)', offset: 0.800, easing: SOFT }, { transform: 'scale(1, 1)' }], { delay: wait, duration: beat, iterations: 6 });
      // It beats, and between two beats it sinks a little. That is all the plan there is.
      const far = tile.y - top + b.view.height * 0.300 + height * 0.200;
      const strokes = 5;
      const keys: Key[] = range(3, (one): Key[] => [[beats + one * 300, { s: 1 }, OUT], [beats + one * 300 + 110, { s: 1.080 }, SOFT], [beats + one * 300 + 280, { s: 1 }]]).flat();
      keys.push([wait, { y: 0, x: 0 }, OUT]);
      for (const one of range(strokes, (index) => index)) { const part = ((one + 1) / strokes) ** 1.300; keys.push([wait + one * beat + beat * 0.550, { y: -far * part - b.size * 0.300, x: Math.sin(one * 1.900 + own * 6) * b.size * 0.500, r: Math.sin(one * 1.900 + own * 6) * 9 }, SOFT], [wait + (one + 1) * beat, { y: -far * part }, OUT]); }
      track(tile.el, keys);
      tile.el.style.zIndex = '4';
    }
    for (const one of range(16, (index) => index)) { const bubble = b.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#fff" fill-opacity="0.250" stroke="#dcf4fc" stroke-width="2"/></svg>', b.mid.x + (((one * 0.755) % 1) - 0.500) * width * 0.900, top + height * 0.950, 8 + (one % 4) * 4); bubble.style.zIndex = '5'; const at = 600 + one * 210; track(bubble, [[at, { o: 0 }], [at + 100, { o: 1 }], [at + 1300, { y: -height * 0.850, x: (one % 2 ? 1 : -1) * 10 }], [at + 1400, { o: 0 }]]); }
    b.say('thud', beats, beats + 300, beats + 600);
    b.say('hum', ...range(5, (one) => rises + 120 + one * beat));
    b.say('bubble', clears, rises + 300, rises + 1500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1c44, #1c4474 70%, #2c5c84)');
    // It was a ship once, first class. The band went; the floor is still good.
    const span = phone ? w * 1.300 : Math.max(w * 1.020, h * 1.900);
    const halls = phone ? 3 : 7;
    for (const one of range(halls, (index) => index)) { const aw = span / halls; const arch = p.prop(svg('0 0 100 180', `<path d="M4 178 V66 C4 24 96 24 96 66 V178 Z" fill="#143460"/><path d="M4 178 V66 C4 24 96 24 96 66 V178" fill="none" stroke="#4c7ca4" stroke-width="5"/><path d="M50 36 V178 M8 90 H92 M8 134 H92" stroke="#2c5484" stroke-width="3"/><path d="M-4 178 V60 H8 V178 Z M92 178 V60 H104 V178 Z" fill="#6c94b4" stroke="#34587c" stroke-width="2.400"/><path d="M-8 60 H12 V50 H-8 Z M88 60 H108 V50 H88 Z" fill="#84acc4" stroke="#34587c" stroke-width="2.400"/>`).replace('<svg ', '<svg overflow="visible" '), mid + (one - (halls - 1) / 2) * aw, aw, h * 0.720, p.floor - h * 0.150); arch.style.zIndex = '1'; }
    const floor = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 0 H400 V60 H0 Z" fill="#3c6484"/>${range(18, (one) => `<path d="M${200 + (one - 9) * 26} 0 L${200 + (one - 8) * 26} 0 L${200 + (one - 8) * 58} 60 L${200 + (one - 9) * 58} 60 Z" fill="${one % 2 ? '#5484a4' : '#345874'}"/>`).join('')}<path d="M0 1.500 H400" stroke="#84acc4" stroke-width="3"/></svg>`, mid, w * 1.040, h * 0.160);
    floor.style.zIndex = '1';
    const [lights, enter, dances, spins, bows] = [250, 1500, 2700, 6000, 8500];
    const lamps: readonly (readonly [number, number, number, readonly [string, string]])[] = phone ? [[0.500, 0.340, 0.250, ['#fcd48c', '#fff4dc']], [0.170, 0.270, 0.190, ['#f48cc4', '#fcd4ec']], [0.840, 0.260, 0.200, ['#8cd4fc', '#dcf4fc']]] : [[0.500, 0.360, 0.300, ['#fcd48c', '#fff4dc']], [0.280, 0.290, 0.240, ['#f48cc4', '#fcd4ec']], [0.720, 0.290, 0.240, ['#8cd4fc', '#dcf4fc']], [0.090, 0.330, 0.210, ['#b48cf4', '#e4d4fc']], [0.910, 0.330, 0.210, ['#7ce4d4', '#d4fcf4']]];
    for (const [one, [x, y, size, [tone, pale]]] of lamps.entries()) {
      const s = h * size;
      const foot = p.floor - h * (1 - y) + s * 0.750;
      const shine = p.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, ${tone}90 0 10%, ${tone}00 68%)"></div>`, w * x, s * 3.400, s * 3.400, foot + s * 1.300);
      shine.style.zIndex = '2';
      shine.style.transformOrigin = '50% 50%';
      const crown = p.prop(svg('0 0 60 92', `<path d="M30 -60 V0" stroke="${pale}" stroke-width="1.600" stroke-dasharray="3 3"/>${jelly(tone, pale)}${[[4, 40], [56, 40], [17, 64], [43, 64], [30, 78]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.600" fill="#fff" stroke="${pale}" stroke-width="1.500"/>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), w * x, s * 1, s * 1.533, foot + s * 0.780);
      crown.style.zIndex = '3';
      const at = lights + one * 220;
      track(crown, [[at, { y: -h * 0.550 }, OUT], [at + 900, { y: 0 }], ...range(5, (beat): Key => [at + 1500 + beat * 1500, { y: beat % 2 ? 0 : h * 0.018, r: beat % 2 ? 2 : -2 }, SOFT])]);
      crown.querySelector('.bell')!.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.900, 1.060)', offset: 0.350 }, { transform: 'scale(1, 1)' }], { delay: at + 900, duration: 1360, iterations: 6, easing: SOFT });
      track(shine, [[at + 700, { o: 0, s: 0.600 }], [at + 1200, { o: 0.900, s: 1 }], ...range(5, (beat): Key => [at + 1900 + beat * 1360, { s: beat % 2 ? 1 : 1.080 }, SOFT])]);
    }
    // One, two, three. They only go sideways, but a waltz is mostly that.
    const beat = 340;
    const size = h * (phone ? 0.260 : 0.330);
    const foot = p.floor - h * 0.045;
    const far = phone ? w * 0.180 : h * 0.420;
    for (const [side, [name, ratio]] of ([['grumpy-crab', 420 / 411], ['pearl-crab', 420 / 383]] as const).entries()) {
      const way = side ? 1 : -1;
      const crab = p.prop(picture(name), mid, size, size / ratio, foot);
      crab.style.zIndex = side ? '6' : '5';
      const keys: Key[] = [[enter, { x: way * (w * 0.600 + size) }, SOFT], ...range(5, (one): Key => [enter + (one + 1) * 220, { x: way * (size * 0.560 + (w * 0.600 + size - size * 0.560) * (1 - (one + 1) / 5)), y: one % 2 ? 0 : -h * 0.014, r: one % 2 ? 3 : -3 }, SOFT])];
      const steps = Math.floor((bows - dances - 100) / beat);
      for (const one of range(steps, (index) => index)) {
        const at = dances + 100 + (one + 1) * beat;
        const turn = at < spins ? 0 : ((at - spins) / beat) * 0.700;
        const drift = Math.sin((one / steps) * Math.PI * 4) * far;
        const lift = one % 3 === 0 ? 0 : one % 3 === 1 ? h * 0.020 : h * 0.010;
        keys.push([at, { x: drift + way * Math.cos(turn) * size * 0.560, y: -lift - way * Math.sin(turn) * h * 0.025, r: way * (one % 6 < 3 ? 5 : -5), s: 1 + way * Math.sin(turn) * 0.120 }, SOFT]);
      }
      keys.push([bows, { x: way * size * 0.620, y: 0, r: 0, s: 1 }, SOFT], [bows + 350, { r: -way * 13, sy: 0.920 }, SOFT], [bows + 800, { r: -way * 13 }, SOFT], [bows + 1100, { r: 0, sy: 1 }]);
      track(crab, keys);
    }
    const seats: readonly (readonly [string, number, number, number])[] = phone ? [['snail-cat', 364 / 420, 0.120, 0.170], ['fish-2', 1.300, 0.890, 0.090]] : [['snail-cat', 364 / 420, 0.110, 0.230], ['fish-2', 1.300, 0.880, 0.120], ['fish-5', 1.300, 0.950, 0.100]];
    for (const [one, [name, ratio, x, big]] of seats.entries()) { const guest = p.prop(picture(name), w * x, h * big * (name.startsWith('fish') ? ratio : 1), h * big / (name.startsWith('fish') ? 1 : ratio), p.floor - h * (name.startsWith('fish') ? 0.200 + one * 0.060 : 0.080)); guest.style.zIndex = '4'; track(guest, [[enter + one * 300, { o: 0, y: h * 0.050 }], [enter + 500 + one * 300, { o: 1, y: 0 }], ...range(16, (index): Key => [dances + index * beat * 1.250, { r: index % 2 ? 4 : -4, y: index % 2 ? 0 : -h * 0.008 }, SOFT])]); }
    for (const one of range(phone ? 12 : 22, (index) => index)) { const bubble = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#fff" fill-opacity="0.200" stroke="#dcf4fc" stroke-width="1.800"/></svg>', ((one * 0.755) % 1) * w, h * (0.016 + (one % 3) * 0.008), h * (0.016 + (one % 3) * 0.008), p.floor); bubble.style.zIndex = '4'; const at = ((one * 0.618) % 1) * 6500; track(bubble, [[at, { o: 0 }], [at + 200, { o: 0.900 }], [at + 3200, { y: -h * 1.050, x: (one % 2 ? 1 : -1) * h * 0.050 }], [at + 3300, { o: 0 }]]); }
    p.say('beam', ...lamps.map((_, one) => lights + 700 + one * 220));
    p.say('scuttle', enter + 100, enter + 700);
    p.say('pluck', ...range(16, (one) => dances + 100 + one * beat));
    p.say('fiddle', dances + 100, dances + 100 + beat * 6, spins, spins + beat * 4);
    p.say('bubble', bows + 200);
  }],
  show: { shapes: ['bubble', 'pearl', 'star'], colors: ['#fcd48c', '#f48cc4', '#8cd4fc', L] },
};
export default day;
