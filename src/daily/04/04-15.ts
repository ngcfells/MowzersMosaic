/** World Art Day: a paint roller, a brush and a sponge disagree about the tiles until they are one brown puddle; a lady with a half smile sits for her portrait, and it is the cat on her lap that is painted. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height, bottom } = b.box;
    const tool = Math.min(width * 0.34, height * 0.34, 150);
    // The roller wants red, in bands from the left. The brush wants blue, from above. The sponge dabs yellow wherever it likes.
    const roll = [600, 1700] as const;
    const brush = [1500, 2500] as const;
    const dabs = range(9, (one) => ({ at: 2300 + one * 150, x: left + (((one * 0.618) % 1) * 0.8 + 0.1) * width, y: top + (((one * 0.38) % 1) * 0.8 + 0.1) * height }));
    const mix = 3750;
    for (const tile of b.tiles) {
      const red = cover(tile, 'inset:-3%;background:#e8485c');
      const blue = cover(tile, 'inset:-3%;background:#3f86d8');
      const gold = cover(tile, 'inset:-3%;background:#f6c83c');
      const brown = cover(tile, 'inset:-4%;background:#7a5638');
      const reds = roll[0] + ((tile.x - left) / width) * (roll[1] - roll[0]);
      const blues = brush[0] + ((tile.y - top) / height) * (brush[1] - brush[0]) + ((tile.col * 7) % 5) * 22;
      red.animate([{ opacity: 0 }, { opacity: 0.95 }], { delay: reds, duration: 70, fill: 'both' });
      blue.animate([{ opacity: 0 }, { opacity: 0.92 }], { delay: blues, duration: 90, fill: 'both' });
      const near = dabs.find(({ x, y }) => Math.hypot(tile.x - x, tile.y - y) < tool * 0.42);
      if (near) gold.animate([{ opacity: 0 }, { opacity: 0.95 }], { delay: near.at + 40, duration: 60, fill: 'both' }); else gold.remove();
      const at = 3350 + b.random() * 400;
      brown.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 350, fill: 'both' });
      // Then none of it holds, and it runs down.
      const melt = mix + 100 + ((tile.y - top) / height) * -60 + b.random() * 260 + 60;
      track(tile.el, [[melt, { sy: 1, y: 0 }, IN], [melt + 700, { y: (bottom - tile.y) * 0.96, sy: 1.6, sx: 0.8 }, OUT], [melt + 820, { sy: 0.2, sx: 1.7, o: 1 }], [melt + 880, { o: 0 }]]);
    }
    const puddle = b.prop('<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M14 30 C-6 16 26 6 54 12 C80 0 118 4 134 11 C170 4 208 16 188 30 C196 44 150 50 118 43 C90 52 50 48 40 42 C22 44 8 40 14 30 Z" fill="#7a5638" stroke="#4a3018" stroke-width="2"/><path d="M40 20 C60 14 80 16 90 18 M130 20 h20" fill="none" stroke="#b08a60" stroke-width="4" stroke-linecap="round"/></svg>', b.mid.x, bottom - height * 0.04, width * 1.05, height * 0.2);
    track(puddle, [[mix + 250, { s: 0 }, OUT], [mix + 1100, { s: 1 }], [5050, {}, IN], [5500, { sx: 0.3, sy: 0, o: 1 }]]);
    const roller = b.prop(svg('0 0 60 100', '<path d="M30 98 V62 H54 V20 H46" fill="none" stroke="#5c6470" stroke-width="5" stroke-linejoin="round"/><path d="M25 70 H35 V100 H25 Z" fill="#e0a030" stroke="#7a4c10" stroke-width="2"/><path d="M4 8 H46 V32 H4 Z" fill="#e8485c" stroke="#7a1426" stroke-width="2.400"/>'), left, b.mid.y, tool * 0.7, tool * 1.15);
    const strokes = 8;
    held(b, roller, 0, [0.5, 0.86], 0, [[300, { x: -b.view.width * 0.5, y: 0 }, OUT], [roll[0], { x: -tool * 0.1, y: -height * 0.35 }], ...range(strokes, (one): Key => [roll[0] + ((one + 1) / strokes) * (roll[1] - roll[0]), { x: ((one + 1) / strokes) * width, y: one % 2 ? -height * 0.35 : height * 0.35 }, SOFT]), [2100, { r: 0 }, SOFT], ...range(8, (one): Key => [2200 + one * 170, { x: width * (one % 2 ? 0.35 : 0.8), y: height * (one % 3 ? 0.25 : -0.25), r: one % 2 ? 18 : -18 }, SOFT]), [3800, { x: b.view.width * 1.1, r: 40 }]]);
    const bristle = b.prop(svg('0 0 50 110', '<path d="M18 2 H32 L30 60 H20 Z" fill="#c88a4c" stroke="#5c3410" stroke-width="2"/><path d="M10 58 H40 V72 H10 Z" fill="#b8c0c8" stroke="#4a525c" stroke-width="2"/><path d="M9 72 H41 C42 88 38 98 36 108 L30 100 L25 109 L19 100 L13 108 C12 98 8 88 9 72 Z" fill="#3f86d8" stroke="#1c3c74" stroke-width="2" stroke-linejoin="round"/>'), b.mid.x, top, tool * 0.55, tool * 1.2);
    held(b, bristle, 1, [0.5, 0.15], 180, [[1200, { y: -b.view.height * 0.6 }, OUT], [brush[0], { x: -width * 0.45, y: -tool * 0.4 }], ...range(10, (one): Key => [brush[0] + ((one + 1) / 10) * (brush[1] - brush[0]), { x: (one % 2 ? -1 : 1) * width * 0.45, y: -tool * 0.4 + ((one + 1) / 10) * height, r: one % 2 ? 12 : -12 }, SOFT]), ...range(6, (one): Key => [2650 + one * 180, { x: width * (one % 2 ? 0.2 : -0.2), y: height * (one % 3 ? 0.3 : 0.6), r: one % 2 ? 25 : -25 }, SOFT]), [3900, { y: -b.view.height * 0.7, r: 0 }]]);
    const sponge = b.prop(svg('0 0 70 50', '<path d="M8 8 C20 2 50 2 62 8 C70 14 68 38 62 44 C46 50 20 50 8 44 C0 38 2 14 8 8 Z" fill="#f6c83c" stroke="#8a6410" stroke-width="2.400"/><g fill="#c8982c"><circle cx="20" cy="18" r="4"/><circle cx="38" cy="14" r="3"/><circle cx="52" cy="22" r="4.400"/><circle cx="28" cy="34" r="4.600"/><circle cx="46" cy="36" r="3"/><circle cx="14" cy="32" r="2.600"/></g>'), left, top, tool * 0.75, tool * 0.54);
    held(b, sponge, 4, [0.5, 0.5], 0, [[2000, { x: width * 0.5, y: b.view.height, s: 1 }, OUT], ...dabs.flatMap(({ at, x, y }): Key[] => [[at - 70, { x: x - left, y: y - top - tool * 0.2, s: 1.1 }, IN], [at, { y: y - top, s: 0.92 }, OUT]]), [3750, { x: right, y: b.view.height, s: 1 }]]);
    for (const one of [roller, bristle, sponge]) one.style.zIndex = '4';
    b.say('swish', 650, 950, 1250, 1600, 2000);
    b.say('stamp', 2300, 2750, 3200);
    b.voice('meow3', 2900);
    b.say('bubble', 4100, 4500);
    b.say('squeak', 5050);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#d8c8a0, #e8dcb8 60%, #c8b088)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A loggia, and behind it hills and a winding road.
    p.prop('<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V200 H0 Z" fill="#c8d8c8"/><path d="M0 110 C40 70 80 100 120 74 C160 50 210 96 260 70 C310 50 350 90 400 66 V200 H0 Z" fill="#8aa898"/><path d="M0 146 C70 120 140 150 220 130 C300 114 350 140 400 126 V200 H0 Z" fill="#a8a870"/></svg>', mid, w, h * 0.72, p.floor - h * 0.24);
    p.prop('', mid, w, h * 0.27).style.background = 'repeating-linear-gradient(90deg, #0000000f 0 2px, transparent 2px 60px), linear-gradient(#b08a68, #8a684a)';
    p.prop('', mid, w, h * 0.035, p.floor - h * 0.24).style.background = '#d8c0a0';
    // The lady: she sits, and gives nothing away. And her cat, which does not sit still for just anyone.
    const tall = Math.min(h * 0.68, w * 0.78);
    const ladyX = phone ? w * 0.3 : mid - h * 0.42;
    const foot = p.floor - h * 0.03;
    const LADY = '<path d="M12 118 V74 H18 V118 M78 118 V74 H84 V118 M10 78 H22 M74 78 H86" stroke="#5c3820" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M30 36 C24 10 38 2 48 2 C60 2 72 10 66 36 C68 50 66 60 62 64 H34 C30 60 28 50 30 36 Z" fill="#4a2c1c" stroke="#2c180e" stroke-width="2"/><path d="M14 118 C14 86 20 64 38 58 H58 C76 64 82 86 82 118 Z" fill="#3c5a4c" stroke="#1c3026" stroke-width="2.400" stroke-linejoin="round"/><path d="M42 44 H54 V56 C58 62 52 70 48 70 C44 70 38 62 42 56 Z" fill="#f0cca0" stroke="#8a5c38" stroke-width="1.600"/><ellipse cx="48" cy="30" rx="13.500" ry="17" fill="#f6d8b0" stroke="#8a5c38" stroke-width="1.800"/><path d="M34 30 C33 12 42 8 48 10 C55 8 63 12 62 30 C59 20 54 15 48 14 C42 15 37 20 34 30 Z" fill="#4a2c1c"/><path d="M32 16 C40 4 56 4 64 16" fill="none" stroke="#1c3026" stroke-width="2"/><path d="M39 27 q3.500 -2.600 7 0 M50 27 q3.500 -2.600 7 0" fill="none" stroke="#4a2c1c" stroke-width="1.200"/><circle class="eye" cx="43" cy="28.400" r="1.700" fill="#2c180e"/><circle class="eye" cx="54" cy="28.400" r="1.700" fill="#2c180e"/><path d="M48 29 V35.500 h2" fill="none" stroke="#b08058" stroke-width="1.300" stroke-linecap="round"/><path d="M43 40.500 C46 41.800 50 41.600 54 39" fill="none" stroke="#a84a44" stroke-width="1.900" stroke-linecap="round"/>';
    const lady = p.prop(svg('0 0 96 120', LADY), ladyX, tall * 0.8, tall, foot);
    track(lady, [[500, { sy: 1 }], ...range(7, (one): Key => [900 + one * 1250, { sy: one % 2 ? 1 : 1.008 }, SOFT])]);
    for (const eye of lady.querySelectorAll('.eye')) eye.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(1.2px)', offset: 0.3 }, { transform: 'translateX(1.2px)', offset: 0.75 }, { transform: 'translateY(0.9px)' }], { delay: 1500, duration: 7000, fill: 'both' });
    const catTall = tall * 0.36;
    const lapCat = p.prop(catSitSvg(0, 'calm').replace(/<\/svg>$/, '<path d="M20 26.500 Q26 30 31 24.800" fill="none" stroke="#5c2a10" stroke-width="1.300" stroke-linecap="round"/></svg>'), ladyX, catTall * 0.78, catTall, foot - tall * 0.08);
    track(lapCat, [[1000, { r: 0 }, SOFT], [1500, { r: -5 }, SOFT], [2100, { r: 0 }], [4300, {}, SOFT], [4500, { sy: 1.040 }, SOFT], [5000, { sy: 1 }]]);
    // Her hands, one over the other, round the cat.
    p.prop(svg('0 0 60 20', '<path d="M2 4 C14 14 24 14 34 12 M58 4 C48 14 38 16 26 15" stroke="#1c3026" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M2 4 C14 14 24 14 34 12 M58 4 C48 14 38 16 26 15" stroke="#3c5a4c" stroke-width="5.600" stroke-linecap="round" fill="none"/><path d="M22 12 C28 9 36 10 38 14 C36 18 26 18 22 12 Z" fill="#f6d8b0" stroke="#8a5c38" stroke-width="1.400"/>'), ladyX, tall * 0.5, tall * 0.17, foot - tall * 0.02);
    // The easel stands with its back to us, and the painter looks past it: thumb out, one eye shut.
    const easelX = phone ? w * 0.68 : mid + h * 0.22;
    const easel = tall * 0.96;
    const LEGS = '<path d="M40 4 L12 118 M40 4 L68 118 M40 4 V96 M20 82 H60" stroke="#7a4e28" stroke-width="4.600" stroke-linecap="round" fill="none"/>';
    const back = p.prop(svg('0 0 80 120', `<path d="M10 14 H70 V82 H10 Z" fill="#e8d8b0" stroke="#7a5a34" stroke-width="3"/><path d="M10 48 H70 M40 14 V82" stroke="#c0a070" stroke-width="3"/>${LEGS}`), easelX, easel * 0.67, easel, foot + h * 0.012);
    const turn = 6500;
    track(back, [[turn, { sx: 1 }, IN], [turn + 300, { sx: 0.03 }], [turn + 301, { o: 0 }]]);
    const cat = catCoat(0);
    const portrait = p.prop(svg('0 0 80 120', `${LEGS}<path d="M6 8 H74 V86 H6 Z" fill="#d8a838" stroke="#6a4810" stroke-width="2.600"/><path d="M12 14 H68 V80 H12 Z" fill="#8aa898"/><path d="M12 56 C24 44 34 52 44 46 C54 40 62 50 68 46 V80 H12 Z" fill="#a8a870"/><path d="M18 80 C18 62 28 54 40 54 C52 54 62 62 62 80 Z" fill="${cat.fur}" stroke="${cat.line}" stroke-width="2"/>${catFace(40, 40, 16, cat, 'calm')}<path d="M34 48 Q41 52 47 45.500" fill="none" stroke="#5c2a10" stroke-width="1.600" stroke-linecap="round"/><path d="M24 74 C32 68 42 70 50 72 C46 78 30 80 24 74 Z" fill="${cat.fur}" stroke="${cat.line}" stroke-width="1.600"/><path d="M10 8 L6 12 M70 8 L74 12 M10 86 L6 82 M70 86 L74 82" stroke="#fff3c0" stroke-width="2"/>`), easelX, easel * 0.67, easel, foot + h * 0.012);
    track(portrait, [[turn + 300, { sx: 0.03, o: 0 }], [turn + 301, { o: 1 }, OUT], [turn + 620, { sx: 1.080 }, SOFT], [turn + 760, { sx: 1 }]]);
    const size = Math.min(h * 0.32, w * 0.29);
    const painterX = phone ? w * 0.89 : easelX + easel * 0.52;
    const BERET = '<path d="M9 10 C6 -2 24 -6 36 0 C46 4 44 12 38 12 Z" fill="#a83a4c" stroke="#5c1420" stroke-width="1.800" stroke-linejoin="round"/><path d="M24 -3 L25 -8" stroke="#5c1420" stroke-width="2.600" stroke-linecap="round"/>';
    const PALETTE = '<path d="M6 44 C-8 38 -14 50 -6 56 C0 60 2 54 6 56 C14 58 16 48 6 44 Z" fill="#d8a870" stroke="#5c3820" stroke-width="1.600"/><circle cx="-5" cy="47" r="2.200" fill="#e8485c"/><circle cx="1" cy="45.500" r="2.200" fill="#3f86d8"/><circle cx="-6" cy="53" r="2.200" fill="#f6c83c"/>';
    const painter = p.prop(catSitSvg(3, 'calm', 'up', { front: 'none' }).replace(/<\/svg>$/, `${BERET}${catHold(catCoat(3), `<g transform="translate(28 1)">${PALETTE}</g>`, [[1, [35, 50]]])}</svg>`), painterX, size * 0.78, size, foot + h * 0.02);
    track(painter, [[600, { r: 0 }, SOFT], [1100, { x: -size * 0.16, r: -12 }, SOFT], [1900, {}, SOFT], [2200, { x: 0, r: 0 }], ...range(10, (one): Key => [2500 + one * 380, { x: one % 3 === 2 ? -size * 0.14 : 0, r: one % 2 ? 4 : -7 }, SOFT]), [turn, { r: 0, x: 0 }], [turn + 900, {}, OUT], [turn + 1080, { y: -h * 0.04 }, IN], [turn + 1260, { y: 0 }], [8600, {}, SOFT], [8900, { r: -14 }, SOFT], [9400, { r: 0 }]]);
    // The arm that paints, with its brush: both turn at the shoulder.
    const BRUSH = '<path d="M14 10 H58" stroke="#5c3410" stroke-width="4" stroke-linecap="round"/><path d="M10 5 H18 V15 H10 Z" fill="#b8c0c8" stroke="#4a525c" stroke-width="1.200"/><path d="M0 10 C4 4 8 5 11 5 V15 C8 15 4 16 0 10 Z" fill="#e88a3c" stroke="#7a3c10" stroke-width="1.200"/>';
    const brush = document.createElement('div');
    brush.style.cssText = 'position:absolute;inset:0;transform-origin:33% 54%';
    brush.innerHTML = svg('0 0 50 64', catHold(catCoat(3), `<g transform="translate(3 33) rotate(8) scale(0.460) translate(-44 -10)">${BRUSH}</g>`, [[-1, [3, 33]]]));
    painter.append(brush);
    track(brush, [[2300, { r: 0 }, SOFT], ...range(16, (one): Key => [2400 + one * 235, { r: 12 * Math.sin(one * 1.900) }, SOFT]), [6260, { r: 0 }]]);
    const NOTE = svg('0 0 30 30', '<path d="M15 3 V18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M15 3 V18" stroke="#a83a4c" stroke-width="4" stroke-linecap="round"/><circle cx="15" cy="26" r="3.200" fill="#a83a4c" stroke="#fff" stroke-width="1.500"/>');
    const surprise = p.prop(NOTE, ladyX + tall * 0.24, h * 0.06, h * 0.06, foot - tall * 0.94);
    track(surprise, [[turn + 900, { s: 0 }, OUT], [turn + 1050, { s: 1.300 }, SOFT], [turn + 1200, { s: 1 }], [turn + 2100, { o: 1 }], [turn + 2300, { o: 0 }]]);
    p.say('swish', 2500, 3200, 3900, 4700, 5400);
    p.voice('purr', 1200);
    p.say('swish', turn);
    p.say('fiddle', turn + 700);
    p.voice('meow2', 8100);
  }],
  show: { shapes: ['paper', 'dot', 'paw'], colors: ['#e8485c', '#3f86d8', '#f6c83c', '#d8a838'] },
};
export default day;
