/** Sunglasses Day: the board is dimmed, darker, darker, till the tiles cannot be seen, and it looks up; a plain cat puts on dark glasses, and a wind machine, a spotlight and slow motion come with them. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

/** Glasses from the front, 200 x 80. */
const glasses = (frame: string, lens: string, clear = 1) => svg('0 0 200 80', `<path d="M8 18 C30 8 74 8 92 20 C98 48 82 74 54 74 C24 74 6 52 8 18 Z M192 18 C170 8 126 8 108 20 C102 48 118 74 146 74 C176 74 194 52 192 18 Z" fill="${lens}" fill-opacity="${clear}" stroke="${frame}" stroke-width="7" stroke-linejoin="round"/><path d="M90 24 C96 16 104 16 110 24" fill="none" stroke="${frame}" stroke-width="7"/><path d="M24 26 L48 60 M36 22 L52 46 M124 26 L148 60 M136 22 L152 46" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.450"/>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { top, width, height } = b.box;
    const [first, each, slips, looks] = [350, 800, 3050, 3300];
    const wide = Math.min(width * 1.040, height * 1.500);
    const tall = wide * 0.400;
    const shade = b.prop('<div style="position:absolute;inset:0;background:#0c0a14;border-radius:6px"></div>', b.mid.x, b.mid.y, width + 6, height + 6);
    shade.style.zIndex = '4';
    const steps = [0.420, 0.760, 1];
    track(shade, [[first, { o: 0, y: 0 }], ...steps.map((dark, index): Key[] => [[first + index * each + 330, { o: index ? steps[index - 1]! : 0 }], [first + index * each + 430, { o: dark }]]).flat(), [4650, {}, IN], [5450, { y: b.view.height }]]);
    for (const tile of b.tiles) track(tile.el, [[slips - 200, { o: 1 }], [slips - 199, { o: 0 }]]);
    // Behind three pairs of dark glasses there have been eyes all the time.
    const eyeY = top + height * 0.400;
    const round = wide * 0.180;
    for (const side of [-1, 1] as const) {
      const eye = b.prop(`${svg('0 0 60 60', '<circle cx="30" cy="30" r="27" fill="#fff" stroke="#17120f" stroke-width="3"/>')}<div class="ball" style="position:absolute;inset:0">${svg('0 0 60 60', '<circle cx="30" cy="30" r="13" fill="#7c5c3c"/><circle cx="30" cy="30" r="8" fill="#17120f"/><circle cx="34" cy="25" r="3.600" fill="#fff"/>')}</div>`, b.mid.x + side * wide * 0.230, eyeY, round, round);
      eye.style.zIndex = '5';
      for (const art of eye.querySelectorAll('svg')) Object.assign(art.style, { display: 'block', width: '100%', height: '100%' });
      track(eye, [[slips - 300, { o: 0, sy: 1 }], [slips - 200, { o: 1 }], [4100, { sy: 1 }], [4180, { sy: 0.050 }], [4300, { sy: 1 }], [4650, { y: 0 }, IN], [5450, { y: b.view.height }]]);
      const far = round * 0.220;
      eye.querySelector('.ball')!.animate([[0, 0, 0], [0.200, 0, -far], [0.420, 0, -far], [0.560, -far, 0], [0.680, -far, 0], [0.800, far, 0], [1, 0, far]].map(([offset, x, y]) => ({ offset: offset!, transform: `translate(${x!.toFixed(1)}px, ${y!.toFixed(1)}px)`, easing: SOFT })), { delay: looks, duration: 1500, fill: 'both' });
    }
    const looksOf = [['#e8503c', '#4c2c5c'], ['#3c8cc8', '#1c2c4c'], ['#17120f', '#0c0a10']] as const;
    for (const [index, [frame, lens]] of looksOf.entries()) {
      const pair = b.prop(glasses(frame, lens, index === 2 ? 1 : 0.700), b.mid.x, eyeY, wide, tall);
      pair.style.zIndex = String(6 + index);
      const at = first + index * each;
      const down = tall * (0.780 + (2 - index) * 0.360);
      track(pair, [[at, { y: -b.view.height, r: index % 2 ? 10 : -10 }, IN], [at + 340, { y: tall * 0.080, r: 0 }, OUT], [at + 460, { y: -tall * 0.050 }, SOFT], [at + 560, { y: 0 }], [slips, { y: 0 }, SOFT], [slips + 260 + index * 60, { y: down }, SOFT], [4650, { y: down }, IN], [5450, { y: b.view.height + down }]]);
      b.say('tok', at + 330);
    }
    b.say('hum', first + 800, first + 1600);
    b.say('squeak', slips);
    b.voice('meow1', looks + 300, 0.800);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#d4d0c4 0 74%, #b0a898 74%)');
    const tall = h * 0.560;
    const foot = p.floor - h * 0.110;
    // An afternoon like any other. There is a plant.
    p.prop(svg('0 0 60 100', '<path d="M30 70 C28 50 14 44 6 46 C8 58 20 62 30 70 C30 48 40 30 52 28 C54 42 42 58 30 70 C28 44 24 24 14 16 C8 32 18 50 30 70" fill="#8c9c7c" stroke="#4c5440" stroke-width="2.400" stroke-linejoin="round"/><path d="M16 70 H44 L40 98 H20 Z" fill="#b89c84" stroke="#5c4c40" stroke-width="2.600" stroke-linejoin="round"/>'), phone ? w * 0.130 : mid - h * 0.480, h * 0.170, h * 0.283, p.floor - h * 0.150);
    p.prop(svg('0 0 60 60', '<path d="M4 4 H56 V56 H4 Z" fill="#e8e4d8" stroke="#8c8474" stroke-width="3"/><path d="M12 44 L26 26 L34 36 L42 28 L50 44 Z" fill="#c4beb0"/>'), phone ? w * 0.830 : mid + h * 0.460, h * 0.170, h * 0.170, p.floor - h * 0.560);
    const plain = p.prop(catSitSvg(MOWZER, 'calm'), mid, tall * 0.780, tall, foot);
    plain.style.zIndex = '2';
    const [dons, slips, again] = [1900, 6000, 7300];
    // Everything that comes with them hangs on one switch, and the switch sits on a nose.
    const stage = p.sky('radial-gradient(circle at 50% 60%, #b43c9c, #3c1464 60%, #140828)');
    stage.style.zIndex = '3';
    stage.style.overflow = 'hidden';
    const onOff = (thing: Element, ease = false) => thing.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: dons / 10000 }, { opacity: 1, offset: dons / 10000 + (ease ? 0.010 : 0.001) }, { opacity: 1, offset: slips / 10000 }, { opacity: 0, offset: slips / 10000 + 0.001 }, { opacity: 0, offset: again / 10000 }, { opacity: 1, offset: again / 10000 + 0.001 }, { opacity: 1, offset: 1 }], { duration: 10000, fill: 'both' });
    onOff(stage);
    const rays = p.prop(`<svg viewBox="0 0 200 200" aria-hidden="true">${range(12, (one) => { const [a, z] = [(one * Math.PI) / 6, (one * Math.PI) / 6 + 0.260]; return `<path d="M100 100 L${(100 + Math.cos(a) * 140).toFixed(1)} ${(100 + Math.sin(a) * 140).toFixed(1)} L${(100 + Math.cos(z) * 140).toFixed(1)} ${(100 + Math.sin(z) * 140).toFixed(1)} Z" fill="#ff8ce0" opacity="0.280"/>`; }).join('')}</svg>`, mid, w * 1.200 + h, w * 1.200 + h, foot - tall * 0.600 + (w * 1.200 + h) / 2);
    rays.style.zIndex = '4';
    rays.style.transformOrigin = '50% 50%';
    onOff(rays);
    rays.firstElementChild!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(70deg)' }], { duration: 10000, fill: 'both' });
    const floor = p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="96" ry="18" fill="#ffd8f4"/></svg>', mid, tall * 1.150, h * 0.110, foot + h * 0.055);
    floor.style.zIndex = '4';
    onOff(floor);
    const beam = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M44 0 H56 L98 100 H2 Z" fill="#fff4d0" opacity="0.300"/></svg>', mid, tall * 1.150, foot + h * 0.040 - (p.floor - h), foot + h * 0.010);
    beam.style.zIndex = '4';
    onOff(beam);
    track(plain, [[500, { r: 0 }, SOFT], [1000, { r: -3 }, SOFT], [1500, { r: 0 }], [slips + 300, { r: 0 }, SOFT], [slips + 700, { r: 4 }, SOFT], [again - 100, { r: 0 }]]);
    // The same cat. One has to look twice.
    const coat = catCoat(MOWZER);
    const locks = range(5, (one) => `<path class="lock" style="transform-origin:${18 + one * 3.500}px 9px" d="M${17 + one * 3.500} 10 C${22 + one * 4} ${-2 - one} ${34 + one * 3} ${-1 - one * 2} ${44 + one * 3} ${3 - one * 3} C${36 + one * 3} ${5 - one} ${28 + one * 3} ${7 - one} ${22 + one * 3.500} 11 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.300" stroke-linejoin="round"/>`).join('');
    const shades = '<path d="M13.500 16.500 C17 14.800 22 15 24 17 C25 21.500 22.500 25 19 25 C15 25 13 21.500 13.500 16.500 Z M36.500 16.500 C33 14.800 28 15 26 17 C25 21.500 27.500 25 31 25 C35 25 37 21.500 36.500 16.500 Z" fill="#17120f" stroke="#ffd84c" stroke-width="1.100"/><path d="M24 17.500 h2" stroke="#ffd84c" stroke-width="1.400"/><path d="M16 17.500 l4 5 M28.500 17.500 l4 5" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity="0.700"/>';
    const scarf = '<path d="M14 32 C20 37 30 37 36 32 L37 37 C30 42 20 42 13 37 Z" fill="#ff4c7c" stroke="#7c1034" stroke-width="1.400" stroke-linejoin="round"/><g class="tail" style="transform-origin:35px 36px"><path d="M34 34 C46 28 54 38 66 32 L68 41 C56 46 46 38 35 41 Z" fill="#ff4c7c" stroke="#7c1034" stroke-width="1.400" stroke-linejoin="round"/></g>';
    const star = p.prop(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, `${scarf}${locks}${shades}</svg>`).replace('<svg ', '<svg overflow="visible" '), mid, tall * 0.780, tall, foot);
    star.style.zIndex = '5';
    onOff(star.firstElementChild!);
    // Slowly, as if there were three cameras on it. There are.
    track(star, [[dons, { r: 0, s: 1.120 }, OUT], [dons + 400, { s: 1.040 }, SOFT], [dons + 1700, { r: -7 }, SOFT], [slips - 100, { r: 6 }], [slips, { r: 0, s: 1 }], [again, { s: 1.300 }, OUT], [again + 400, { s: 1.160 }, SOFT], [again + 1400, { r: -6 }, SOFT], [9950, { r: 5 }]]);
    for (const [index, lock] of [...star.querySelectorAll('.lock')].entries()) lock.animate([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(9deg) scaleX(1.120)' }, { transform: 'rotate(-5deg)' }], { delay: index * -170, duration: 1100, iterations: Infinity, easing: 'ease-in-out' });
    star.querySelector('.tail')!.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg) skewY(6deg)' }, { transform: 'rotate(-9deg)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
    // The machine that makes the wind, and the one who holds it.
    const fanX = mid - (phone ? w * 0.370 : h * 0.560);
    const fan = p.prop(svg('0 0 80 120', '<path d="M40 60 V108 M20 114 H60" stroke="#4c5468" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="40" r="35" fill="#e4ecf4" stroke="#24304c" stroke-width="4"/><g class="blade" style="transform-origin:40px 40px"><path d="M40 40 C28 26 32 10 42 8 C52 14 48 30 40 40 C56 32 72 40 72 50 C64 58 48 52 40 40 C40 58 28 70 16 64 C14 52 28 44 40 40 Z" fill="#6c9cd8" stroke="#24304c" stroke-width="2.400" stroke-linejoin="round"/></g><circle cx="40" cy="40" r="5" fill="#24304c"/><path d="M40 5 V75 M5 40 H75" stroke="#24304c" stroke-width="1.400"/>'), fanX, h * 0.200, h * 0.300, foot + h * 0.020);
    fan.style.zIndex = '5';
    onOff(fan);
    fan.querySelector('.blade')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 260, iterations: Infinity });
    for (const one of range(phone ? 8 : 14, (each) => each)) {
      const petal = p.prop(`<svg viewBox="0 0 20 14" aria-hidden="true"><path d="M1 8 C6 0 16 0 19 6 C14 13 6 14 1 8 Z" fill="${['#ffd84c', '#ff8cc0', '#fff'][one % 3]!}"/></svg>`, fanX, h * 0.040, h * 0.028, foot - h * (0.060 + ((one * 3) % 7) * 0.080));
      petal.style.zIndex = '6';
      const from = (one % 2 ? again : dons) + 100 + one * 190;
      const end = Math.min(from + 2600, one % 2 ? 9990 : slips - 10);
      if (end - from > 500) track(petal, [[from, { x: 0, o: 0 }], [from + 60, { o: 1 }, OUT], [end - 60, { x: w * (0.500 + (one % 3) * 0.180), y: -h * 0.100, r: 300, o: 1 }], [end, { o: 0 }]]);
    }
    for (const [index, at] of [dons + 700, dons + 1900, dons + 2900, again + 500, again + 1100, again + 1800].entries()) {
      const flash = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 L57 43 L100 50 L57 57 L50 100 L43 57 L0 50 L43 43 Z" fill="#fff"/></svg>', w * ([0.120, 0.880, 0.250, 0.800, 0.160, 0.680][index]!), h * 0.200, h * 0.200, p.floor - h * (0.050 + (index % 3) * 0.050));
      flash.style.zIndex = '7';
      flash.style.transformOrigin = '50% 50%';
      track(flash, [[at, { s: 0, r: 0 }, OUT], [at + 90, { s: 1.200 }, IN], [at + 300, { s: 0, r: 40 }]]);
      p.say('shutter', at);
    }
    // They come down from above; they slip off; and nobody is going to leave it at that.
    const wide = tall * 0.780 * 0.480;
    const loose = p.prop(glasses('#ffd84c', '#17120f'), mid, wide, wide * 0.400, foot - tall * 0.610);
    loose.style.zIndex = '8';
    track(loose, [[dons - 600, { y: -h * 0.700 }, 'linear'], [dons, { y: 0, o: 1 }], [dons + 1, { o: 0 }], [slips - 1, { o: 0, y: 0 }], [slips, { o: 1 }, IN], [slips + 350, { y: tall * 0.590, r: 14 }, OUT], [again - 420, { r: 10 }, IN], [again - 1, { y: 0, r: 0, o: 1 }], [again, { o: 0 }]]);
    p.voice('meow1', 700);
    p.say('zap', dons, again);
    p.say('gust', dons + 200, dons + 2100, again + 200);
    p.say('beam', dons + 100);
    p.say('tok', slips + 340);
    p.voice('meow3', slips + 600);
    p.say('trumpet', again + 200);
    p.voice('purr', again + 1300, 0.700);
  }],
  show: { shapes: ['star', 'petal', 'spark'], colors: ['#ffd84c', '#ff4c7c', '#b43c9c', '#fff'] },
};
export default day;
