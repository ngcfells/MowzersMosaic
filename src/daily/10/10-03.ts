/** Techies Day: the board hangs, spins its wheel, is turned off, and on; a cat crawls behind a desk of cables, unplugs one, and a city goes dark and says sorry. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';
import { catCoat, catSitSvg } from '../../ui/pets';

const L = '#20283c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Letters of three by five windows. */
const LETTERS: Readonly<Record<string, readonly string[]>> = { S: ['###', '#..', '###', '..#', '###'], O: ['###', '#.#', '#.#', '#.#', '###'], R: ['##.', '#.#', '##.', '#.#', '#.#'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'] };

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [hangs, spins, off, on, ends] = [150, 1100, 2900, 3700, 4700];
    // Row after row it slips. Do not touch anything, it might be thinking.
    const slips = range(b.rows, () => range(5, () => (b.random() - 0.500) * width * 0.260));
    const bands = range(b.rows, () => b.random());
    for (const tile of b.tiles) {
      const mine = slips[tile.row]!;
      const jam = bands[tile.row]! < 0.550;
      const mid = b.mid.y - tile.y;
      track(tile.el, [[hangs, { x: 0, y: 0 }], ...(jam ? range(5, (one): Key[] => { const at = hangs + one * 170 + bands[tile.row]! * 60; return [[at + 1, { x: mine[one]! }], [at + 110, { x: mine[one]! }]]; }).flat() : []), [spins - 60, { x: jam ? mine[4]! * 0.500 : 0 }], [off, { sx: 1, sy: 1, y: 0 }, IN], [off + 170, { x: jam ? mine[4]! * 0.500 : 0, y: mid * 0.985, sy: 0.060 }], [off + 175, {}, IN], [off + 330, { x: -tile.dx, sx: 0.100 }], [off + 380, { o: 0 }]]);
    }
    const glass = b.prop('', b.mid.x, b.mid.y, width * 1.020, height * 1.020);
    glass.style.cssText += ';background:#ffffff70;border-radius:8px;z-index:4';
    track(glass, [[spins, { o: 0 }], [spins + 500, { o: 1 }], [off, { o: 1 }], [off + 60, { o: 0 }]]);
    // The wheel. It turns very evenly; whatever else is broken, that is not.
    const size = Math.min(width * 0.460, height * 0.400);
    const wheel = b.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="#fff" ${S}/>${range(8, (one) => `<path d="M50 50 L${(50 + Math.cos((one / 8) * Math.PI * 2) * 40).toFixed(1)} ${(50 + Math.sin((one / 8) * Math.PI * 2) * 40).toFixed(1)} A40 40 0 0 1 ${(50 + Math.cos(((one + 1) / 8) * Math.PI * 2) * 40).toFixed(1)} ${(50 + Math.sin(((one + 1) / 8) * Math.PI * 2) * 40).toFixed(1)} Z" fill="${['#f0545c', '#f8943c', '#f8d43c', '#8ccc4c', '#3cb48c', '#3c9ce0', '#6c6ce0', '#c45cc8'][one]!}"/>`).join('')}<circle cx="50" cy="50" r="11" fill="#fff"/>`), b.mid.x, b.mid.y, size);
    wheel.style.zIndex = '6';
    wheel.style.transformOrigin = '50% 50%';
    track(wheel, [[spins, { s: 0, r: 0 }, OUT], [spins + 200, { s: 1, r: 60 }], [off, { s: 1, r: 900 }], [off + 1, { o: 0 }]]);
    // The one who knows about these things. They never say what they did.
    const pw = Math.min(width * 0.260, 92);
    const switchY = b.mid.y + height * 0.330;
    const button = b.prop(svg('0 0 60 60', `<circle cx="30" cy="30" r="27" fill="#4c5c7c" ${S}/><path d="M20 21 A14 14 0 1 0 40 21 M30 13 V29" fill="none" stroke="#8cf0c4" stroke-width="5" stroke-linecap="round"/>`), b.mid.x, switchY, pw);
    button.style.zIndex = '7';
    const press = (at: number): Key[] => [[at - 60, { s: 1 }], [at, { s: 0.820 }], [at + 140, { s: 1 }]];
    track(button, [[off - 900, { s: 0 }, OUT], [off - 650, { s: 1 }], ...press(off), ...press(on), [on + 250, { s: 1 }, IN], [on + 450, { s: 0 }]]);
    const coat = catCoat(0);
    const long = b.view.height;
    const paw = b.prop(`<svg viewBox="0 0 40 ${Math.round((long / pw) * 40)}" aria-hidden="true"><path d="M8 900 V24 C8 6 32 6 32 24 V900 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.400"/><path d="M15 10 V20 M20 8 V19 M25 10 V20" stroke="${coat.line}" stroke-width="1.800" stroke-linecap="round"/><path d="M6 62 H34 V74 H6 Z" fill="#4c9ce0" stroke="${coat.line}" stroke-width="2"/></svg>`, b.mid.x, switchY + long / 2, pw, long);
    paw.style.zIndex = '8';
    paw.style.transformOrigin = '50% 0';
    track(paw, [[off - 450, { y: long, r: -24 }, OUT], [off - 120, { y: pw * 0.500 }, IN], [off, { y: 0 }], [off + 160, { y: pw * 0.500 }], [on - 100, { y: pw * 0.500 }, IN], [on, { y: 0 }], [on + 160, { y: pw * 0.500 }, IN], [on + 550, { y: long }]]);
    // On again: a line, a page, a greeting; and what was on it? What was on what?
    const screen = b.prop(`<svg viewBox="0 0 100 ${((height / width) * 100).toFixed(1)}" aria-hidden="true"><g fill="none" stroke="#8cf0c4" stroke-width="2.600" stroke-linecap="round">${range(5, (one) => `<path class="line" d="M12 ${16 + one * 9} h${[34, 52, 22, 60, 40][one]!}"/>`).join('')}</g><path class="ok" d="M36 74 L47 86 L68 62" fill="none" stroke="#8cf0c4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`, b.mid.x, b.mid.y, width, height, true);
    screen.style.cssText += `;background:${L};border-radius:8px;z-index:2`;
    track(screen, [[on, { sx: 0.050, sy: 0.006, o: 0 }], [on + 1, { o: 1 }, OUT], [on + 130, { sx: 1 }, OUT], [on + 300, { sy: 1 }], [ends + 200, { o: 1 }], [ends + 700, { o: 0 }]]);
    screen.querySelectorAll('.line').forEach((line, one) => line.animate([{ opacity: 0 }, { opacity: 1 }], { delay: on + 350 + one * 90, duration: 1, fill: 'both' }));
    screen.querySelector('.ok')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: on + 850, duration: 1, fill: 'both' });
    b.say('zap', hangs + 60, hangs + 400);
    b.say('hum', spins + 200);
    b.say('tok', off, on);
    b.say('pew', off + 40);
    b.say('jingle', on + 850);
    b.voice('meow4', off - 800, 0.900, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#4c5474, #343c58)');
    // An office at the end of a day, and from its window one sees everything that runs on electricity.
    const ww = Math.min(w * 0.940, h * 1.500);
    const wh = h * (phone ? 0.400 : 0.470);
    const wFoot = p.floor - h * 0.500;
    const view = p.prop('', mid, ww, wh, wFoot);
    view.style.cssText += `;background:linear-gradient(#2c3468, #b4648c);border:5px solid ${L};border-radius:6px;box-sizing:border-box;overflow:hidden;z-index:1`;
    const [crawls, pulls, dark, sorry, back] = [500, 3300, 3700, 5600, 8300];
    // Twenty one windows across, seven down; the word SORRY fits, which the architects deny.
    const [cols, rows] = [21, 9];
    const cell = { w: (ww * 0.960) / cols, h: (wh * 0.900) / rows };
    const heights = range(cols, (one) => [9, 9, 9, 8, 8, 8, 9, 9, 9, 9, 8, 8, 8, 8, 9, 9, 9, 8, 8, 8, 9][one]!);
    const word = 'SORRY';
    const says = (col: number, row: number) => { const at = col - 1; if (at < 0) return false; const letter = LETTERS[word[Math.floor(at / 4)] ?? '']; const line = row - 2; return !!letter && line >= 0 && line < 5 && letter[line]?.[at % 4] === '#'; };
    const panes: string[] = [];
    for (const col of range(cols, (index) => index)) {
      const tall = heights[col]!;
      panes.push(`<rect x="${col * 10}" y="${(rows - tall) * 10}" width="10.200" height="${tall * 10 + 12}" fill="${['#3c3c68', '#444474', '#34345c'][Math.floor((col + 1) / 4) % 3]!}"/>`);
      for (const row of range(tall, (index) => index + rows - tall)) panes.push(`<rect class="pane" data-c="${col}" data-r="${row}" x="${col * 10 + 2}" y="${row * 10 + 2}" width="6" height="6.400" fill="#ffe08c"/>`);
    }
    const city = document.createElement('div');
    city.style.cssText = `position:absolute;left:2%;bottom:0;width:96%;height:${((cell.h * rows * 1.080) / wh) * 100}%`;
    city.innerHTML = `<svg viewBox="0 0 ${cols * 10} ${rows * 10 + 8}" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${panes.join('')}</svg>`;
    view.append(city);
    for (const pane of city.querySelectorAll<SVGElement>('.pane')) {
      const [col, row] = [Number(pane.dataset['c']), Number(pane.dataset['r'])];
      const lit = ((col * 0.618 + row * 0.381) % 1) < 0.720 ? 1 : 0.120;
      const out = dark + (col / cols) * 700 + ((row * 0.570) % 1) * 80;
      const letter = says(col, row);
      const again = back + ((col * 0.755 + row * 0.570) % 1) * 500;
      pane.animate([{ opacity: lit, offset: 0 }, { opacity: lit, offset: out / 10000 }, { opacity: 0.060, offset: (out + 40) / 10000 }, { opacity: 0.060, offset: (sorry + col * 40) / 10000 }, { opacity: letter ? 1 : 0.060, offset: (sorry + col * 40 + 30) / 10000 }, { opacity: letter ? 1 : 0.060, offset: again / 10000 }, { opacity: lit, offset: (again + 40) / 10000 }, { opacity: lit, offset: 1 }], { duration: 10000, fill: 'both' });
    }
    const night = p.prop('', mid, w * 1.040, h * 1.300, p.floor + h * 0.100);
    night.style.cssText += ';background:#0c1024;z-index:7';
    track(night, [[dark, { o: 0 }], [dark + 700, { o: 0.450 }], [back, { o: 0.450 }], [back + 400, { o: 0 }]]);
    // The desk, and what is under it. Nobody has seen the floor since the spring.
    const dw = Math.min(w * 0.980, h * 1.200);
    const deskTop = p.floor - h * 0.350;
    p.prop('', mid, w * 1.020, h * 0.120).style.cssText += `;background:#2c3450;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop('', mid, dw, h * 0.045, deskTop + h * 0.045).style.cssText += `;background:#d49c64;border:3px solid ${L};border-radius:5px;box-sizing:border-box;z-index:4`;
    for (const side of [-1, 1] as const) p.prop('', mid + side * dw * 0.450, h * 0.035, h * 0.320, p.floor - h * 0.010).style.cssText += `;background:#b47c4c;border:3px solid ${L};box-sizing:border-box;z-index:4`;
    const screenW = h * 0.190;
    const pc = p.prop(svg('0 0 100 84', `<path d="M40 64 H60 L64 80 H36 Z" fill="#8c98b4" ${S}/><path d="M4 4 H96 V66 H4 Z" fill="#c4ccdc" ${S}/><path d="M11 11 H89 V59 H11 Z" fill="#20283c"/><g class="on"><path d="M11 11 H89 V59 H11 Z" fill="#5cb8ec"/><path d="M20 22 h32 M20 31 h46 M20 40 h24 M20 49 h38" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`), mid + dw * 0.250, screenW, screenW * 0.840, deskTop + h * 0.006);
    pc.style.zIndex = '4';
    pc.querySelector('.on')!.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: dark / 10000 }, { opacity: 0, offset: (dark + 20) / 10000 }, { opacity: 0, offset: back / 10000 }, { opacity: 1, offset: (back + 40) / 10000 }, { opacity: 1, offset: 1 }], { duration: 10000, fill: 'both' });
    p.prop(svg('0 0 60 60', `<path d="M10 22 H42 V44 C42 54 10 54 10 44 Z" fill="#f0545c" ${S}/><path d="M42 27 C56 27 54 44 41 42" fill="none" ${S}/>`), mid - dw * 0.330, h * 0.080, h * 0.080, deskTop + h * 0.010).style.zIndex = '4';
    const tones = ['#f0545c', '#f8d43c', '#3cb48c', '#c45cc8', '#f8943c', '#8cb4f4'];
    const knots = p.prop(`<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">${range(10, (one) => { const x = 20 + one * 28; const d = `M${x} 0 C${x + 60} 30 ${x - 80} 60 ${(x * 1.700) % 280} 96`; return `<path d="${d}" fill="none" stroke="${L}" stroke-width="6.500"/><path d="${d}" fill="none" stroke="${tones[one % 6]!}" stroke-width="3.400"/>`; }).join('')}</svg>`, mid, dw * 0.840, h * 0.300, p.floor - h * 0.020);
    knots.style.zIndex = '2';
    // In front it goes in. There is a tail. It moves as a tail does when something is about to happen.
    const coat = catCoat(0);
    const size = h * (phone ? 0.400 : 0.420);
    const rear = p.prop(svg('0 0 100 80', `<path d="M70 26 C86 18 90 4 80 -10 C74 -20 82 -30 90 -26" class="tail" fill="none" stroke="${coat.line}" stroke-width="12" stroke-linecap="round" style="transform-origin:70px 26px"/><path d="M70 26 C86 18 90 4 80 -10 C74 -20 82 -30 90 -26" class="tail" fill="none" stroke="${coat.fur}" stroke-width="7.600" stroke-linecap="round" style="transform-origin:70px 26px"/><path d="M6 60 C4 38 24 20 50 20 C78 20 92 40 88 66 L86 76 H12 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/>${tailRoot('M66 31 L70 26 C86 18 90 4 80 -10 C74 -20 82 -30 90 -26', 7.6, coat.fur, 18, 'class="tail" style="transform-origin:70px 26px"')}<path d="M36 21 l-3 14 M50 19 v15 M64 21 l3 14" stroke="${coat.mark ?? coat.line}" stroke-width="5" stroke-linecap="round"/><path d="M58 78 C54 64 64 56 76 58 C90 60 94 70 90 78 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/>`).replace('<svg ', '<svg overflow="visible" '), mid - dw * 0.090, size * 0.740, size * 0.590, p.floor - h * 0.030);
    rear.style.zIndex = '3';
    for (const tail of rear.querySelectorAll('.tail')) tail.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(16deg)' }], { delay: crawls, duration: 330, iterations: 18, direction: 'alternate', easing: 'ease-in-out' });
    const out = 4500;
    track(rear, [[crawls, { x: -dw * 0.560, o: 1 }, SOFT], ...range(8, (one): Key => [crawls + 250 + one * 200, { x: -dw * 0.560 * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.008 }, SOFT]), ...range(5, (one): Key => [2500 + one * 150, { r: one % 2 ? 4 : -4 }, SOFT]), [pulls, { r: 0 }], [pulls + 90, { x: -size * 0.080, r: -5 }, OUT], [pulls + 300, { x: 0, r: 0 }], [out - 200, { y: 0 }, IN], [out, { y: h * 0.100 }], [out + 1, { o: 0 }]]);
    const spark = p.prop(svg('0 0 60 60', '<path d="M30 2 L36 20 L54 12 L44 28 L58 36 L40 38 L42 56 L30 42 L18 56 L20 38 L2 36 L16 28 L6 12 L24 20 Z" fill="#fcf48c" stroke="#20283c" stroke-width="2.400" stroke-linejoin="round"/>'), mid + size * 0.360, h * 0.170, h * 0.170, p.floor - h * 0.080);
    spark.style.zIndex = '5';
    track(spark, [[pulls, { s: 0, o: 1 }, OUT], [pulls + 110, { s: 1.200 }], [pulls + 330, { s: 0 }]]);
    // Two eyes, in the dark, over the edge of the desk, with a plug beside them.
    const eyesW = h * 0.150;
    const eyes = p.prop(svg('0 0 80 40', '<ellipse cx="22" cy="20" rx="14" ry="16" fill="#c4ec5c"/><ellipse cx="58" cy="20" rx="14" ry="16" fill="#c4ec5c"/><ellipse cx="24" cy="19" rx="5" ry="11" fill="#101420"/><ellipse cx="56" cy="19" rx="5" ry="11" fill="#101420"/>'), mid - dw * 0.090, eyesW, eyesW * 0.500, p.floor - h * 0.130);
    eyes.style.zIndex = '8';
    track(eyes, [[out, { o: 0 }], [out + 1, { o: 1 }], [out + 500, { sy: 1 }], [out + 580, { sy: 0.080 }], [out + 680, { sy: 1 }], [out + 760, { sy: 0.080 }], [out + 860, { sy: 1 }], [sorry + 500, { x: 0 }, SOFT], [sorry + 700, { x: eyesW * 0.150 }, SOFT], [sorry + 1300, { x: -eyesW * 0.150 }, SOFT], [sorry + 1800, { x: 0 }], [back, { o: 1 }], [back + 200, { o: 0 }]]);
    const plug = `<g transform="translate(46 18) rotate(30)"><path d="M0 26 C-6 16 6 12 0 5" fill="none" stroke="#20283c" stroke-width="5"/><path d="M0 26 C-6 16 6 12 0 5" fill="none" stroke="#f0545c" stroke-width="2.600"/><path d="M-5 -5 H5 V5 C5 8 -5 8 -5 5 Z" fill="#f0545c" stroke="#20283c" stroke-width="1.600" stroke-linejoin="round"/><path d="M-2.600 -5 V-11 M2.600 -5 V-11" stroke="#20283c" stroke-width="2.400" stroke-linecap="round"/></g>`;
    const paw = `<circle cx="46" cy="23" r="4.600" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.600"/>`;
    const arm = `<path d="M34 37 C40 36 44 32 46 25" fill="none" stroke="${coat.line}" stroke-width="9" stroke-linecap="round"/><path d="M34 37 C40 36 44 32 46 25" fill="none" stroke="${coat.fur}" stroke-width="6" stroke-linecap="round"/>`;
    const meek = p.prop(catSitSvg(0, 'scared', 'flat', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${plug}${arm}${paw}</svg>`), mid - dw * 0.090, h * 0.234, h * 0.300, p.floor - h * 0.030);
    meek.style.zIndex = '6';
    track(meek, [[out, { o: 0 }], [out + 1, { o: 1 }], [back + 300, { r: 0 }, SOFT], [back + 700, { r: -5 }, SOFT], [back + 1100, { r: 4 }, SOFT], [back + 1500, { r: 0 }]]);
    p.say('servo', crawls + 100, crawls + 1100);
    p.say('zap', pulls);
    p.say('rumble', dark);
    p.say('pew', dark + 100, dark + 400);
    p.say('tok', ...range(5, (one) => sorry + one * 160));
    p.say('beam', back);
    p.voice('meow5', sorry + 1000, 1.100, 0.500);
    p.voice('meow4', back + 700, 1.200, 0.400);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#ffe08c', '#3c9ce0', '#f0545c', '#3cb48c'] },
};
export default day;
