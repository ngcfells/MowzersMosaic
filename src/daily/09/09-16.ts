/** Collect Rocks Day: a small hammer taps, and in every dull tile there is a hollow of crystals, which goes in a pocket; a plain stone is put in a case with a lamp, and in the dark it turns out to glow. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#38303c';
const GEMS = ['#a46cd8', '#4cb8d8', '#e87ca4', '#6cc88c', '#f0b44c'];
const ROCK = '<path d="M5 24 L9 9 L21 4 L33 8 L37 22 L30 35 L12 36 Z" fill="#9c9490" stroke="#38303c" stroke-width="2" stroke-linejoin="round"/><path d="M12 14 L19 10 M26 26 L31 22 M13 28 h4" stroke="#7c7470" stroke-width="2" stroke-linecap="round"/>';
const GEODE = (tone: string) => `<path d="M5 24 L9 9 L21 4 L33 8 L37 22 L30 35 L12 36 Z" fill="#9c9490" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M10 23 L13 12 L21 9 L30 12 L32 22 L27 30 L14 31 Z" fill="#fff" stroke="${L}" stroke-width="1.200"/><path d="M12 23 L16 17 L15 13 L21 17 L28 13 L26 19 L31 22 L25 24 L26 29 L20 25 L15 29 L16 24 Z" fill="${tone}"/><path d="M21 17 L23 21 L20 25 L17 21 Z" fill="#fff" opacity="0.600"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [turns, taps, ends] = [80, 900, 4600];
    const hw = Math.min(width * 0.300, 110);
    // To and fro over the board in five passes, a tap to every stone or so.
    const passes = 5;
    const each = (ends - taps - 500) / passes;
    const order = (row: number) => Math.min(passes - 1, Math.floor((row / b.rows) * passes));
    for (const tile of b.tiles) {
      const own = b.random();
      const at = turns + own * 500;
      const pass = order(tile.row);
      const part = (tile.x - left) / width;
      const hit = taps + pass * each + (pass % 2 ? 1 - part : part) * each * 0.850 + 40;
      const stone = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-6%;width:112%;height:112%;transform:rotate(${Math.floor(own * 4) * 90}deg)">${ROCK}</svg>`);
      const gem = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-6%;width:112%;height:112%">${GEODE(GEMS[Math.floor(own * 500) % 5]!)}</svg>`);
      track(stone, [[at, { s: 0.500, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 240, { s: 1 }], [hit, { o: 1 }], [hit + 1, { o: 0 }]]);
      track(gem, [[hit, { o: 0, s: 1.250 }], [hit + 1, { o: 1 }, SOFT], [hit + 180, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 120, duration: 120, fill: 'both' }));
      // Into the pocket. It is a deep pocket.
      const go = hit + 420 + own * 160;
      track(tile.el, [[go, { x: 0, y: 0, s: 1, r: 0 }, SOFT], [go + 200, { y: -b.size * 0.400 }, IN], [go + 620, { x: b.mid.x - tile.x, y: bottom - tile.y + height * 0.020, s: 0.550, r: tile.dx > 0 ? -160 : 160 }], [go + 660, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const pocket = b.prop(`<svg viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true"><path d="M6 8 H154 V60 C154 78 142 86 124 86 H36 C18 86 6 78 6 60 Z" fill="#5c7ca8" stroke="${L}" stroke-width="3"/><path d="M6 8 H154 V24 H6 Z" fill="#6c8cb8" stroke="${L}" stroke-width="3"/><path d="M14 32 V60 C14 72 24 78 38 78 H122 C136 78 146 72 146 60 V32" fill="none" stroke="#f0c878" stroke-width="2" stroke-dasharray="6 5"/><circle cx="80" cy="16" r="5" fill="#f0c878" stroke="${L}" stroke-width="2"/></svg>`, b.mid.x, bottom - height * 0.020, width * 0.560, height * 0.210);
    pocket.style.zIndex = '6';
    track(pocket, [[turns, { y: height * 0.500, o: 0 }], [turns + 1, { o: 1 }, OUT], [taps, { y: 0 }], ...range(12, (one): Key => [taps + 700 + one * 270, { sy: one % 2 ? 1 : 1.060, sx: one % 2 ? 1 : 1.030 }, SOFT]), [5000, { y: 0 }, IN], [5450, { y: height * 0.300 + b.view.height * 0.500 }]]);
    const hammer = b.prop(svg('0 0 100 100', `<path d="M44 26 L90 88" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M44 26 L90 88" stroke="#c88c4c" stroke-width="8" stroke-linecap="round"/><path d="M14 40 L46 12 C54 10 66 16 72 26 C62 22 56 26 52 34 L30 54 Z" fill="#b4bcc8" stroke="${L}" stroke-width="3.400" stroke-linejoin="round"/>`), left, top, hw);
    hammer.style.zIndex = '8';
    hammer.style.transformOrigin = '88% 86%';
    const off = { x: hw * 0.300, y: hw * 0.050 };
    const keys: Key[] = [[taps - 300, { x: width * 0.500, y: -b.view.height * 0.500, o: 0 }], [taps - 299, { o: 1 }]];
    for (const pass of range(passes, (index) => index)) for (const step of range(6, (index) => index)) {
      const time = taps + pass * each + (step / 5) * each * 0.850;
      const part = pass % 2 ? 1 - step / 5 : step / 5;
      const y = ((pass + 0.500) / passes) * height;
      keys.push([time, { x: part * width + off.x, y: y + off.y, r: -12 }, OUT], [time + each * 0.080, { r: 22 }, IN]);
      if (step % 2 === 0) b.say('tok', time);
    }
    held(b, hammer, 1, [0.86, 0.83], -35, [...keys, [ends - 350, { r: 0 }, IN], [ends + 50, { x: right - left + b.view.width * 0.500, y: -height * 0.200 }]]);
    b.say('crackle', taps + 300, taps + 1400, taps + 2500);
    b.say('jingle', 2300, 3700);
    b.say('stamp', 5000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [sets, lamp, click, glows] = [1500, 2500, 5000, 5400];
    p.sky('linear-gradient(#dcd0c0, #b8a48c)');
    // A museum of one room and, since this morning, one exhibit.
    const caseW = Math.min(w * 0.480, h * 0.460);
    const x = mid + (phone ? w * 0.140 : h * 0.200);
    const base = p.floor - h * 0.300;
    p.prop('', mid, w, h * 0.130).style.cssText += `;background:#7c6450;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop(svg('0 0 100 80', `<path d="M8 4 H92 V16 H84 V70 H92 V79 H8 V70 H16 V16 H8 Z" fill="#a88468" ${S}/><path d="M30 34 H70 V52 H30 Z" fill="#f0c878" ${S}/><path d="M37 41 H63 M42 46 H58" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`), x, caseW * 1.060, caseW * 0.700, p.floor - h * 0.020).style.zIndex = '2';
    const top = base + h * 0.020;
    p.prop(svg('0 0 100 14', '<ellipse cx="50" cy="8" rx="38" ry="6" fill="#c8344c" stroke="#38303c" stroke-width="2"/>'), x, caseW * 0.800, caseW * 0.112, top - caseW * 0.010).style.zIndex = '3';
    const PATH = 'M8 52 C6 34 18 14 40 10 C64 6 88 22 92 42 C94 56 84 62 50 62 C18 62 10 62 8 52 Z';
    const rockW = caseW * 0.520;
    const stone = p.prop(svg('0 0 100 66', `<path d="${PATH}" fill="#948c88" stroke="${L}" stroke-width="3"/><path d="M26 30 L36 24 M60 48 L72 44 M30 48 h8" stroke="#74706c" stroke-width="3" stroke-linecap="round"/>`), x, rockW, rockW * 0.660, top - caseW * 0.060);
    stone.style.zIndex = '4';
    const catX = phone ? w * 0.200 : mid - h * 0.420;
    const tall = h * (phone ? 0.380 : 0.460);
    track(stone, [[500, { x: catX - x + tall * 0.200, y: -h * 0.060 }, SOFT], [sets - 250, { x: 0, y: -h * 0.160 }, IN], [sets, { y: 0 }]]);
    // A lid of glass, so that nobody runs off with it.
    const glass = p.prop(svg('0 0 100 90', `<path d="M4 88 V8 H96 V88 Z" fill="#dcf0fc" opacity="0.300"/><path d="M4 88 V8 H96 V88 Z" fill="none" ${S}/><path d="M16 60 L38 20 M24 66 L50 20" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.800"/><circle cx="50" cy="5" r="4" fill="#f0c878" stroke="${L}" stroke-width="2"/>`), x, caseW, caseW * 0.900, top);
    glass.style.zIndex = '6';
    track(glass, [[sets + 200, { y: -h * 0.900, o: 0 }], [sets + 201, { o: 1 }, IN], [sets + 700, { y: 0 }], [sets + 760, { sy: 0.970 }], [sets + 860, { sy: 1 }]]);
    const beam = p.prop(svg('0 0 100 100', '<path d="M42 0 H58 L96 100 H4 Z" fill="#fff4b4" opacity="0.700"/>').replace('<svg ', '<svg preserveAspectRatio="none" '), x, caseW * 1.100, caseW * 1.250, top);
    beam.style.zIndex = '3';
    track(beam, [[lamp, { o: 0 }], [lamp + 40, { o: 1 }], [lamp + 100, { o: 0.200 }], [lamp + 180, { o: 1 }], [click, { o: 1 }], [click + 40, { o: 0 }]]);
    p.prop(svg('0 0 60 40', `<path d="M27 0 H33 V12 H27 Z" fill="${L}"/><path d="M8 36 C10 18 20 12 30 12 C40 12 50 18 52 36 Z" fill="#4c7c6c" ${S}/>`), x, caseW * 0.300, caseW * 0.200, top - caseW * 1.150).style.zIndex = '7';
    p.prop('', x, 3, h, top - caseW * 1.330).style.cssText += `;background:${L};z-index:6`;
    // The keeper, proud. It was found by the bins.
    const coat = catCoat(1);
    const keeper = (mood: 'calm' | 'happy', arms: readonly (readonly [1 | -1, readonly [number, number]])[], still: string = '') => { const cat = p.prop(catSitSvg(1, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M20 34 L25 37 L30 34 V40 L25 37 L20 40 Z" fill="#c8344c" stroke="${L}" stroke-width="1.200" stroke-linejoin="round"/>${catHold(coat, still, arms as never)}</svg>`), catX, tall * 0.780, tall, p.floor - h * 0.010); cat.style.zIndex = '8'; return cat; };
    const [carries, shows, amazed] = [keeper('calm', [[-1, [30, 38]], [1, [46, 38]]]), keeper('calm', [[-1, [14, 48]], [1, [54, 26]]]), keeper('happy', [[-1, [2, 20]], [1, [48, 20]]])];
    track(carries, [[0, { o: 1 }], [sets, { o: 1 }], [sets + 1, { o: 0 }]]);
    track(shows, [[sets, { o: 0 }], [sets + 1, { o: 1 }], [lamp + 500, { r: 0 }, SOFT], [lamp + 800, { r: 5 }, SOFT], [lamp + 1200, { r: 0 }], [click + 700, { o: 1 }], [click + 701, { o: 0 }]]);
    track(amazed, [[click + 700, { o: 0 }], [click + 701, { o: 1 }, OUT], [click + 900, { y: -h * 0.070 }, IN], [click + 1100, { y: 0 }], ...range(9, (one): Key => [click + 1500 + one * 330, { r: one % 2 ? 4 : -4 }, SOFT])]);
    // Closing time. Then the light nobody had put there.
    const dark = p.prop('', mid, w * 1.040, h * 1.500, p.floor + h * 0.100);
    dark.style.cssText += ';background:#0c1030;z-index:9';
    track(dark, [[click, { o: 0 }], [click + 60, { o: 0.900 }], [glows, { o: 0.900 }, SOFT], [glows + 1300, { o: 0.720 }]]);
    const halo = p.prop('', x, caseW * 2.700, caseW * 2.700, top - caseW * 0.060 + caseW * 1.170);
    halo.style.cssText += ';background:radial-gradient(circle, #5cf0c8b0, #4c8cf060 38%, #4c8cf000 68%);z-index:9';
    halo.style.transformOrigin = '50% 50%';
    track(halo, [[glows, { o: 0, s: 0.300 }, SOFT], [glows + 1300, { o: 1, s: 1 }], ...range(4, (one): Key => [glows + 2100 + one * 700, { s: one % 2 ? 1 : 1.080 }, SOFT])]);
    const lit = p.prop(svg('0 0 100 66', `<path d="${PATH}" fill="#6cf4c8" stroke="#e4fff4" stroke-width="2.600"/><path d="M22 44 C28 24 44 18 58 22 C48 30 40 40 38 54 Z" fill="#5cb4fc"/><path d="M62 24 C76 28 84 38 82 50 C72 52 62 48 56 40 Z" fill="#c48cfc"/><path d="M40 54 L50 36 L62 54 Z" fill="#fcf48c"/>`), x, rockW, rockW * 0.660, top - caseW * 0.060);
    lit.style.zIndex = '10';
    track(lit, [[glows, { o: 0 }, SOFT], [glows + 1000, { o: 1 }]]);
    for (const one of range(phone ? 14 : 26, (index) => index)) {
      const fleck = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 L12.400 7.600 L19 10 L12.400 12.400 L10 19 L7.600 12.400 L1 10 L7.600 7.600 Z" fill="#c8fff0"/></svg>', w * ((one * 0.755) % 1), h * 0.034, h * 0.034, p.floor - h * (0.060 + ((one * 0.570) % 1) * 0.860));
      fleck.style.zIndex = '10';
      const at = glows + 700 + ((one * 0.618) % 1) * 1500;
      track(fleck, [[at, { o: 0, s: 0.300 }, SOFT], [at + 500, { o: 1, s: 1 }, SOFT], [at + 1200, { o: 0.300 }, SOFT], [at + 1900, { o: 1 }]]);
    }
    p.say('stamp', sets, sets + 700);
    p.say('tok', lamp, click);
    p.voice('meow4', sets + 1500, 1, 0.400);
    p.say('theremin', glows + 100);
    p.voice('trill2', click + 900);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['star', 'dot'], colors: ['#6cf4c8', '#5cb4fc', '#c48cfc', '#fcf48c'] },
};
export default day;
