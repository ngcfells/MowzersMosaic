/** Superhero Day: a signal shines on the clouds, and the tiles are whisked away in a blink with a gust after; a mild cat goes into a closet, and out comes the cape, the pose and the price tag. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

const PAW = '<path d="M0 -2 C-15 -2 -25 12 -22 22 C-19 30 -10 31 0 27 C10 31 19 30 22 22 C25 12 15 -2 0 -2 Z"/><ellipse cx="-26" cy="-4" rx="7" ry="10" transform="rotate(-24 -26 -4)"/><ellipse cx="-10" cy="-18" rx="7.500" ry="11" transform="rotate(-8 -10 -18)"/><ellipse cx="10" cy="-18" rx="7.500" ry="11" transform="rotate(8 10 -18)"/><ellipse cx="26" cy="-4" rx="7" ry="10" transform="rotate(24 26 -4)"/>';

const day: DayScene = {
  reload: [5000, (b) => {
    const { width, height, bottom, left } = b.box;
    // It gets dark, a lamp is lit below, and on a cloud there is the sign.
    const dark = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height);
    dark.style.background = '#0c1028';
    track(dark, [[400, { o: 0 }], [900, { o: 0.72 }], [2950, {}], [3250, { o: 0 }]]);
    const size = Math.min(width * 0.78, height * 0.6);
    const at = { x: b.mid.x + width * 0.04, y: b.box.top + height * 0.42 };
    const cloud = b.prop(svg('0 0 140 90', '<path d="M20 76 C-4 74 0 44 22 46 C20 20 54 8 68 28 C82 8 118 20 112 46 C142 44 144 76 118 76 Z" fill="#7a86b0" opacity="0.900"/>'), at.x, at.y, size * 1.300, size * 0.84);
    const beam = b.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 100 L30 20 L98 10 L8 100 Z" fill="#fff3a8" opacity="0.420"/></svg>', (left + at.x + size * 0.36) / 2, (bottom + at.y) / 2, at.x + size * 0.36 - left, bottom - at.y + size * 0.3);
    const sign = b.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="46" fill="#ffe88a" stroke="#fff8d0" stroke-width="4"/><g transform="translate(50 50) scale(1.150)" fill="#1c2048">${PAW}</g>`), at.x, at.y, size * 0.72);
    for (const one of [cloud, beam, sign]) one.style.zIndex = '4';
    track(cloud, [[700, { x: -width * 0.4, o: 0 }, OUT], [1150, { x: 0, o: 1 }], [2950, {}], [3150, { o: 0 }]]);
    for (const one of [beam, sign]) track(one, [[1300, { o: 0 }], [1330, { o: 1 }], [1400, { o: 0.2 }], [1480, { o: 1 }], [2950, {}], [3000, { o: 0 }]]);
    // A blink: something red goes by, too fast to say what, and there is no board. Then the wind of it.
    const blink = 3000;
    const streak = b.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 C60 10 130 24 200 8 L188 30 L200 48 C130 40 60 50 0 34 Z" fill="#e0304c"/><path d="M0 32 C60 22 130 30 196 24" fill="none" stroke="#ffd45c" stroke-width="5"/></svg>', b.mid.x, b.mid.y, b.view.width * 1.200, height * 0.32);
    streak.style.zIndex = '4';
    track(streak, [[blink, { x: -b.view.width * 1.300, r: -8, o: 0 }], [blink + 10, { o: 1 }], [blink + 260, { x: b.view.width * 1.300 }], [blink + 270, { o: 0 }]]);
    for (const tile of b.tiles) {
      const pass = blink + 40 + (tile.x / b.view.width) * 170;
      track(tile.el, [[pass, { x: 0, sx: 1 }], [pass + 90, { x: b.view.width * 0.5, y: -tile.dy * 0.6, sx: 3, sy: 0.4 }], [pass + 180, { x: b.view.width * 1.200, o: 0 }]]);
    }
    for (const index of range(16, (one) => one)) {
      const wind = b.prop('<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 C30 4 60 16 100 8" fill="none" stroke="#8a94b8" stroke-width="2.600" stroke-linecap="round"/></svg>', 0, b.box.top + ((index * 0.618) % 1) * height, width * 0.4, 14);
      const when = blink + 620 + index * 55;
      track(wind, [[when, { x: -width * 0.5, o: 0 }], [when + 40, { o: 0.9 }], [when + 480, { x: b.view.width + width * 0.4 }]]);
    }
    // One sheet of paper turns in the air, and comes down where the board was.
    const note = b.prop(svg('0 0 40 50', `<path d="M2 2 H38 V48 H2 Z" fill="#fff" stroke="#6a7090" stroke-width="2"/><g transform="translate(20 24) scale(0.420)" fill="#e0304c">${PAW}</g>`), b.mid.x, b.mid.y, Math.min(60, width * 0.16), Math.min(75, width * 0.2));
    track(note, [[blink + 700, { x: -width * 0.5, y: -height * 0.3, o: 0 }], [blink + 720, { o: 1 }, SOFT], [blink + 1000, { x: width * 0.16, y: -height * 0.22, r: 50 }, SOFT], [blink + 1300, { x: -width * 0.1, y: 0, r: -30 }, SOFT], [blink + 1600, { x: width * 0.04, y: height * 0.24, r: 8 }], [blink + 1900, { o: 0 }]]);
    b.say('hum', 1300);
    b.say('trumpet', 1700);
    b.say('zap', blink);
    b.say('whoosh', blink + 60);
    b.say('gust', blink + 620);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f0d8c4, #e0bca4)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(20, (one) => `<path d="M${one * 20 + 10} 0 V100" stroke="#d0a48c" stroke-width="1.200"/>`).join('')}</svg>`, mid, w, h * 0.8, p.floor - h * 0.17);
    p.prop('', mid, w, h * 0.18).style.background = 'linear-gradient(#a87454, #7a5038)';
    const rug = p.prop('<svg viewBox="0 0 200 40" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#4a7a9a"/><ellipse cx="100" cy="20" rx="82" ry="13" fill="none" stroke="#f3e3c0" stroke-width="3"/></svg>', mid, Math.min(w * 0.94, h * 1.200), Math.min(w * 0.19, h * 0.24), p.floor - h * 0.01);
    track(rug, [[0, { y: 0 }]]);
    const foot = p.floor - h * 0.09;
    const tall = h * 0.66;
    const wide = tall * 0.6;
    const back = p.floor - h * 0.15;
    // A closet that is only a closet, until it shakes.
    const closet = p.prop(svg('0 0 100 166', '<path d="M4 6 H96 V160 H4 Z" fill="#8a5a38" stroke="#3a2214" stroke-width="3"/><path d="M0 0 H100 V9 H0 Z" fill="#a87048" stroke="#3a2214" stroke-width="2.400"/><path d="M10 14 H90 V152 H10 Z" fill="#2c1810"/><path d="M10 24 H90" stroke="#c8a870" stroke-width="3"/><path d="M22 24 V34 M22 34 l-8 10 V84 h16 V44 Z" fill="#6a8a5c" stroke="#24381c" stroke-width="1.600"/><path d="M40 24 V34 M40 34 l-7 10 V94 h14 V44 Z" fill="#c88a4c" stroke="#4a2c10" stroke-width="1.600"/><path d="M78 24 V34 M78 34 l-8 10 V80 h16 V44 Z" fill="#7a6ab0" stroke="#28204a" stroke-width="1.600"/><path d="M8 160 V166 M92 160 V166" stroke="#3a2214" stroke-width="8"/>'), mid, wide, tall, back);
    const size = Math.min(tall * 0.62, w * 0.46);
    const coat = catCoat(MOWZER);
    const GLASSES = `<circle cx="20.600" cy="19.400" r="4.600" fill="#fff" fill-opacity="0.350" stroke="#3a2c20" stroke-width="1.500"/><circle cx="29.400" cy="19.400" r="4.600" fill="#fff" fill-opacity="0.350" stroke="#3a2c20" stroke-width="1.500"/><path d="M25 18.600 h0.100" stroke="#3a2c20" stroke-width="1.600"/><path d="M20 33 L25 36 L30 33 L30 40 L25 37 L20 40 Z" fill="#4a7a9a" stroke="#1c3448" stroke-width="1.300" stroke-linejoin="round"/>`;
    const mild = p.prop(catSitSvg(MOWZER, 'calm').replace(/<\/svg>$/, `${GLASSES}</svg>`), mid, size * 0.78, size, foot);
    const [enters, shakes, opens] = [2300, 2700, 4700];
    track(mild, [[400, { x: -w * 0.75 }], ...range(8, (one): Key => [400 + (one + 1) * 150, { x: -w * 0.75 * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.014 }]), [1750, { r: 0 }, SOFT], [1850, { r: -8 }, SOFT], [2050, { r: 8 }, SOFT], [2200, { r: 0 }], [enters - 40, {}, SOFT], [enters + 260, { y: -(back - foot) - h * 0.075, s: 0.86 }], [enters + 330, { o: 1 }], [enters + 340, { o: 0 }]]);
    const DOOR = '<svg viewBox="0 0 46 148" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H45 V147 H1 Z" fill="#a87048" stroke="#3a2214" stroke-width="2.400"/><path d="M8 10 H38 V64 H8 Z M8 76 H38 V138 H8 Z" fill="#b88058" stroke="#6a3e20" stroke-width="1.800"/></svg>';
    const rattle: Key[] = range(16, (one): Key => [shakes + one * 105, { x: one % 2 ? wide * 0.018 : -wide * 0.018, r: one % 2 ? 1.300 : -1.300 }]);
    track(closet, [[enters, { x: 0 }], ...rattle, [shakes + 1700, { x: 0, r: 0 }]]);
    for (const side of [-1, 1]) {
      const door = p.prop(DOOR, mid + side * wide * 0.215, wide * 0.43, tall * 0.86, back - tall * 0.05);
      door.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      track(door, [[500, { ry: side * 108 }], [enters + 350, {}, IN], [enters + 560, { ry: 0 }], ...rattle.map(([at, pose]): Key => [Math.max(at, enters + 570 + (at - shakes) * 0.9), pose]), [shakes + 1900, { x: 0, r: 0 }], [opens, {}, OUT], [opens + 180, { ry: side * 118 }]]);
      const knob = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#ffd45c" stroke="#6a4810" stroke-width="1.400"/></svg>', mid + side * wide * 0.05, h * 0.02, h * 0.02, back - tall * 0.45);
      track(knob, [[enters + 550, { o: 0 }], [enters + 560, { o: 1 }], [opens, {}], [opens + 20, { o: 0 }]]);
    }
    // What flies out over the top while it is at it.
    for (const [index, html] of ['<path d="M4 20 C4 8 20 8 20 14 C20 8 36 8 36 20 Z" fill="#e0a83c" stroke="#5c3c10" stroke-width="1.800"/>', '<path d="M6 6 H22 V22 C36 22 38 34 34 36 H6 Z" fill="#c0486c" stroke="#4a1428" stroke-width="1.800"/>', '<path d="M4 30 V14 C4 4 30 4 30 14 V30 Z M0 30 H40" fill="#5c7a9a" stroke="#1c3448" stroke-width="2"/>', '<path d="M8 4 H32 L28 36 H12 Z" fill="#7ab08a" stroke="#24482c" stroke-width="1.800"/>'].entries()) {
      const thing = p.prop(svg('0 0 40 40', html), mid, size * 0.24, size * 0.24, back - tall * 0.98);
      const at = shakes + 250 + index * 370;
      const way = index % 2 ? 1 : -1;
      track(thing, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 320, { x: way * wide * 0.5, y: -h * 0.13, r: way * 160 }, IN], [at + 850, { x: way * wide * (0.9 + index * 0.08), y: tall * 1.050, r: way * 380 }]]);
      p.say('pop', at);
    }
    // The hero. The cape is red, the wind is its own.
    const cape = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 C30 14 10 40 2 84 C14 78 20 90 30 84 C38 96 48 84 58 92 C68 82 78 94 98 80 C92 40 72 14 50 8 Z" fill="#e0304c" stroke="#7a1020" stroke-width="2.600" stroke-linejoin="round"/><path d="M44 20 C32 40 26 60 24 80 M58 20 C70 40 74 62 76 80" fill="none" stroke="#a81c34" stroke-width="2.600"/></svg>', mid, size * 1.300, size * 1.040, foot - size * 0.02);
    cape.style.transformOrigin = '50% 12%';
    const ARMS = (() => { const one = (side: 1 | -1) => { const d = `M${25 + side * 10} 36 L${25 + side * 20} 43 L${25 + side * 11} 50`; return `<path d="${d}" fill="none" stroke="${coat.line}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${coat.fur}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; }; return one(1) + one(-1); })();
    const SUIT = `<path d="M13 15 C17 11 33 11 37 15 L36 23 C31 25 29 22 25 22 C21 22 19 25 14 23 Z" fill="#2c3a7a" stroke="#141c40" stroke-width="1.200" stroke-linejoin="round"/><ellipse cx="20.400" cy="18.600" rx="3" ry="2.600" fill="#fff"/><ellipse cx="29.600" cy="18.600" rx="3" ry="2.600" fill="#fff"/><circle cx="20.900" cy="18.700" r="1.300" fill="#17120f"/><circle cx="29.100" cy="18.700" r="1.300" fill="#17120f"/><path d="M17 32 C22 35 28 35 33 32" fill="none" stroke="#e0304c" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="42" r="6.500" fill="#ffd45c" stroke="#8a6010" stroke-width="1.300"/><g transform="translate(25 41.500) scale(0.140)" fill="#e0304c">${PAW}</g>`;
    const hero = p.prop(catSitSvg(MOWZER, 'calm', 'up', { front: 'none' }).replace(/<\/svg>$/, `${SUIT}${ARMS}</svg>`), mid, size * 0.78, size, foot);
    const jump: Key[] = [[opens + 40, { y: -h * 0.075, s: 0.7, o: 0 }], [opens + 50, { o: 1 }, OUT], [opens + 330, { y: -h * 0.24, s: 1 }, IN], [opens + 620, { y: 0 }]];
    track(hero, [...jump, [opens + 690, { sy: 0.86, sx: 1.060 }], [opens + 850, { sy: 1, sx: 1 }], [7200, { r: 0 }, SOFT], [7600, { r: 7 }, SOFT], [8500, { r: 7 }, SOFT], [8900, { r: 0 }]]);
    track(cape, [...jump, ...range(12, (one): Key => [opens + 850 + one * 320, { sx: one % 2 ? 1.100 : 0.92, r: one % 2 ? 4 : -4 }, SOFT])]);
    for (const index of range(10, (one) => one)) {
      const ray = p.prop('<svg viewBox="0 0 10 60" aria-hidden="true"><path d="M5 0 L9 60 H1 Z" fill="#ffd45c"/></svg>', mid, size * 0.06, size * 0.36, foot - size * 1.050);
      ray.style.transformOrigin = '50% 220%';
      track(ray, [[opens + 650, { r: (index - 4.500) * 19, sy: 0, o: 0 }], [opens + 660, { o: 1 }, OUT], [opens + 900, { sy: 1 }], [opens + 1300, {}], [opens + 1600, { o: 0 }]]);
    }
    // It turns a little, to be admired; and the tag swings out.
    const tag = p.prop(svg('0 0 50 60', '<path d="M25 0 C28 8 24 14 25 20" fill="none" stroke="#6a5a4a" stroke-width="1.800"/><path d="M12 26 L25 16 L38 26 V56 H12 Z" fill="#fffbe8" stroke="#6a5a4a" stroke-width="2.200" stroke-linejoin="round"/><circle cx="25" cy="25" r="2.600" fill="#6a5a4a"/><path d="M17 33 L33 33 M17 38 L28 38" stroke="#a89a88" stroke-width="2"/><path d="M16 49 L34 43" stroke="#e0304c" stroke-width="2.600"/><path d="M18 48 h5 M27 48 h6" stroke="#2c3a7a" stroke-width="3.400"/>'), mid + size * 0.44, size * 0.27, size * 0.33, foot - size * 0.12);
    tag.style.transformOrigin = '50% 0';
    track(tag, [[6900, { s: 0, r: 60, o: 0 }], [6910, { o: 1 }, OUT], [7150, { s: 1.200, r: -30 }, SOFT], [7450, { s: 1, r: 24 }, SOFT], [7800, { r: -16 }, SOFT], [8150, { r: 10 }, SOFT], [8500, { r: -5 }, SOFT], [8900, { r: 0 }]]);
    p.voice('meow1', 1800);
    p.say('stomp', enters + 540);
    p.say('rattle', shakes, shakes + 700);
    p.say('trumpet', opens);
    p.say('thud', opens + 640);
    p.say('jingle', 7000);
    p.voice('snicker', 7900);
  }],
  show: { shapes: ['star', 'paw', 'spark'], colors: ['#e0304c', '#ffd45c', '#2c3a7a', '#ffffff'] },
};
export default day;
