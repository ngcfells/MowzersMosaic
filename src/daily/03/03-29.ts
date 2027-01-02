/** Smoke and Mirrors Day: mirrors slide in and the board is in nine places, and when they fold it is in none; a magician saws a box in two, and both halves walk off as whole cats. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catFace, catSitSvg } from '../../ui/pets';

const SMOKE = '<svg viewBox="0 0 100 70" aria-hidden="true"><g fill="#e6e0f0"><circle cx="24" cy="44" r="19"/><circle cx="48" cy="28" r="24"/><circle cx="76" cy="42" r="20"/><circle cx="50" cy="52" r="18"/></g><g fill="#ffffff" opacity="0.7"><circle cx="44" cy="22" r="11"/><circle cx="70" cy="36" r="9"/><circle cx="24" cy="38" r="8"/></g></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [wide, tall] = [width / 3, height / 3];
    const small = 0.29;
    // A corner of the board, copied once for each glass: that is all a mirror needs.
    const [cols, rows] = [Math.min(b.cols, 7), Math.min(b.rows, 8)];
    const slide = 750;
    const folds = 3300;
    const real = 4;
    for (const tile of b.tiles) {
      const shrinks = slide + 250;
      track(tile.el, [[shrinks, { x: 0, y: 0, s: 1 }, SOFT], [shrinks + 650, { x: -tile.dx * (1 - small), y: -tile.dy * (1 - small), s: small }], [folds + 1150, {}], [folds + 1160, { o: 0 }]]);
    }
    for (const index of range(9, (one) => one)) {
      const [col, row] = [index % 3, Math.floor(index / 3)];
      const [x, y] = [left + (col + 0.5) * wide, top + (row + 0.5) * tall];
      const glass = b.prop('', x, y, wide * 0.97, tall * 0.97, index === real);
      glass.style.cssText += ';box-sizing:border-box;border:4px solid #d9a83c;border-radius:6px;background:linear-gradient(125deg, #dcebf6 0 30%, #ffffff 30% 38%, #c4dcec 38% 62%, #f3faff 62% 67%, #b8d2e6 67%);overflow:hidden';
      if (index !== real) {
        const copy = document.createElement('div');
        const scale = Math.min((wide * 0.8) / (cols * b.size), (tall * 0.8) / (rows * b.size));
        copy.style.cssText = `position:absolute;left:50%;top:50%;width:${cols * b.size}px;height:${rows * b.size}px;transform:translate(-50%, -50%) scale(${(col === 1 ? 1 : -1) * scale}, ${scale})`;
        for (const tile of b.tiles) {
          if (tile.row >= rows || tile.col >= cols) continue;
          const twin = tile.el.cloneNode(true) as HTMLElement;
          twin.className = '';
          twin.style.cssText = `position:absolute;left:${tile.col * b.size}px;top:${tile.row * b.size}px;width:${b.size}px;height:${b.size}px`;
          for (const square of twin.children) (square as HTMLElement).style.position = 'absolute';
          copy.append(twin);
        }
        glass.append(copy);
        const at = slide + 700 + ((index * 5) % 9) * 60;
        copy.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 250, fill: 'both' });
      }
      const from = [[-1, 0], [0, -1], [1, 0]][index % 3]!;
      const comes = slide - 450 + ((index * 5) % 9) * 60;
      // One after another they turn their edge to us, and with the last of them it is gone.
      const at = index === real ? folds + 1050 : folds + ((index * 4) % 9) * 110;
      track(glass, [[comes, { x: from[0]! * b.view.width, y: from[1]! * b.view.height * (row === 2 ? -1 : 1), ry: 0 }, OUT], [comes + 480, { x: 0, y: 0 }], [at, {}, IN], [at + 260, { ry: 90 }], [at + 270, { o: 0 }]]);
      b.say('tok', at + 200);
    }
    for (const index of range(3, (one) => one)) {
      const puff = b.prop(SMOKE, b.mid.x + (index - 1) * wide * 0.8, b.mid.y + (index % 2 ? -1 : 1) * tall * 0.2, wide * 1.6, wide * 1.12);
      puff.style.zIndex = '4';
      const at = folds + 1120 + index * 60;
      track(puff, [[at, { s: 0.1, o: 0 }], [at + 30, { o: 0.95 }, OUT], [at + 450, { s: 1.25, r: index * 12 - 12 }, SOFT], [5550, { s: 1.7, y: -height * 0.18, o: 0 }]]);
    }
    b.say('whoosh', 350, 650);
    b.say('jingle', slide + 800);
    b.say('boom', folds + 1130);
  }],
  win: [9900, (p) => {
    p.sky('radial-gradient(circle at 50% 40%, #4a2c7a, #1c1238)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.2).style.background = 'linear-gradient(#8a4a6b, #5c2c4a)';
    for (const index of range(14, (one) => one)) {
      const star = p.prop(svg('0 0 20 20', '<path d="M10 0 L12.4 7.6 20 10 12.4 12.4 10 20 7.6 12.4 0 10 7.6 7.6 Z" fill="#ffe08a"/>'), w * ((index * 0.618) % 1), h * 0.03, h * 0.03, p.floor - h * (0.45 + ((index * 0.37) % 0.44)));
      star.style.transformOrigin = '50% 50%';
      track(star, range(8, (one): Key => [one * 1400, { s: (one + index) % 2 ? 0.4 : 1, r: one * 45 }, SOFT]));
    }
    const foot = p.floor - h * 0.08;
    const box = Math.min(w * 0.3, h * 0.34);
    const tall = box * 0.62;
    const paint = catCoat(0);
    const edge = `stroke="${paint.line}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
    // One long box on wheels, that is really two.
    const half = (left: boolean) => svg('0 0 100 62', `<path d="M3 4 H97 V50 H3 Z" fill="${left ? '#e0405c' : '#3f78d0'}" stroke="#1c1238" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 11 H90 V43 H10 Z" fill="none" stroke="#ffe08a" stroke-width="2.4"/><path d="M50 15 l3.4 8 8.6 .6 -6.6 5.6 2 8.4 -7.4 -4.6 -7.4 4.6 2 -8.4 -6.6 -5.6 8.6 -.6 Z" fill="#ffe08a"/><circle cx="18" cy="55" r="6" fill="#c4ccd4" stroke="#1c1238" stroke-width="2.4"/><circle cx="82" cy="55" r="6" fill="#c4ccd4" stroke="#1c1238" stroke-width="2.4"/>`);
    const HEAD = svg('0 0 60 60', catFace(30, 32, 22, paint, 'happy'));
    const FEET = svg('0 0 50 60', `<path d="M0 14 C14 8 30 10 36 14 C44 16 44 28 36 29 H0 Z" fill="${paint.fur}" ${edge}/><path d="M0 34 C14 30 30 31 36 35 C44 37 44 49 36 50 H0 Z" fill="${paint.fur}" ${edge}/><path d="M33 18 h5 M33 23 h5 M33 39 h5 M33 44 h5" ${edge}/>`);
    const joint = mid + (phone ? w * 0.03 : 0);
    const saw = 2300;
    const apart = 4300;
    const opens = 5900;
    const away = Math.min(w * 0.17, box * 0.62);
    const roll = (side: number): Key[] => [[apart, { x: 0 }, SOFT], [apart + 650, { x: side * away }]];
    const wag = p.prop(HEAD, joint - box * 1.03, tall * 0.95, tall * 0.95, foot - tall * 0.1);
    track(wag, [...range(8, (one): Key => [600 + one * 420, { r: one % 2 ? 7 : -7 }, SOFT]), ...roll(-1), [opens - 100, { x: -away, s: 1, r: 0 }, IN], [opens + 60, { x: -away + box * 0.4, s: 0.6, o: 0 }]]);
    const kick = p.prop(FEET, joint + box * 1.1, tall * 0.62, tall * 0.74, foot - tall * 0.22);
    // They kick when the saw starts, and go on when they are far from their owner.
    track(kick, [[saw, { r: 0 }], ...range(14, (one): Key => [saw + 100 + one * 135, { r: one % 2 ? 6 : -6 }]), [apart, { r: 0 }, SOFT], [apart + 650, { x: away }], ...range(5, (one): Key => [apart + 750 + one * 130, { r: one % 2 ? 8 : -8 }]), [opens, { r: 0 }, IN], [opens + 160, { x: away - box * 0.4, s: 0.6, o: 0 }]]);
    for (const side of [-1, 1]) {
      const one = p.prop(half(side < 0), joint + side * box * 0.485, box, tall, foot);
      track(one, [...roll(side), [opens, { sx: 1 }, IN], [opens + 200, { y: h * 0.02, sy: 0.05, sx: 1.2 }], [opens + 260, { o: 0 }]]);
    }
    const size = Math.min(h * 0.36, w * 0.36);
    const magX = joint - (phone ? 0 : box * 0.1);
    const wizard = p.prop(catSitSvg(MOWZER, 'calm').replace(/<\/svg>$/, '<path d="M13 31 C2 42 0 54 1 63 H16 C13 50 15 40 19 34 Z M37 31 C48 42 50 54 49 63 H34 C37 50 35 40 31 34 Z" fill="#8a2c8a" stroke="#2c0c34" stroke-width="1.6"/><path d="M17 32 L25 37 L33 32 L33 41 L25 37 L17 41 Z" fill="#e0405c" stroke="#5c1024" stroke-width="1.4" stroke-linejoin="round"/><path d="M13 9 V-14 H37 V9 Z" fill="#1c1a26" stroke="#0a0810" stroke-width="1.6"/><path d="M13 3 H37 V9 H13 Z" fill="#e0405c"/><path d="M5 9 H45" stroke="#0a0810" stroke-width="4" stroke-linecap="round"/></svg>'), magX, size * 0.78, size, foot - tall * 0.62);
    p.scene.insertBefore(wizard, wag);
    track(wizard, [[300, { y: size * 1.2 }, OUT], [700, { y: 0 }], ...range(14, (one): Key => [saw + 100 + one * 135, { x: one % 2 ? 7 : -7, r: one % 2 ? 2.5 : -2.5 }, SOFT]), [apart, { x: 0, r: 0 }, OUT], [apart + 300, { y: -h * 0.03 }, SOFT], [apart + 650, { y: 0 }], [opens + 900, { r: 0 }, SOFT], [opens + 1150, { r: -14 }, SOFT], [opens + 1600, {}, SOFT], [opens + 1850, { r: 14 }, SOFT], [opens + 2300, {}, SOFT], [opens + 2550, { r: 0 }, OUT], [opens + 2750, { y: -h * 0.02 }], [opens + 2950, { y: 0 }]]);
    const blade = p.prop(svg('0 0 120 40', `<path d="M2 8 H90 V24 L${range(15, (one) => `${87 - one * 6} ${one % 2 ? 24 : 30}`).join(' L')} L2 20 Z" fill="#d3dbe4" stroke="#3a4450" stroke-width="2" stroke-linejoin="round"/><path d="M88 4 H112 C120 4 120 30 110 32 H94 L88 26 Z M98 12 V23 H108 V12 Z" fill="#c98a3c" fill-rule="evenodd" stroke="#4a2c10" stroke-width="2" stroke-linejoin="round"/>`), joint + box * 0.3, box * 1.15, box * 0.38, foot - tall * 1.05);
    blade.style.transformOrigin = '50% 50%';
    track(blade, [[saw - 700, { y: -h * 0.6, r: -20 }, OUT], [saw, { y: 0, r: 0 }], ...range(14, (one): Key => [saw + 100 + one * 135, { x: (one % 2 ? 1 : -1) * box * 0.2, y: (tall * 0.95 * (one + 1)) / 14 }, SOFT]), [apart - 60, {}, IN], [apart + 300, { y: h * 0.5, r: 60 }], [apart + 320, { o: 0 }]]);
    // Smoke, and where there was half of one, there is all of two.
    for (const [index, side] of [-1, 1].entries()) {
      const x = joint + side * (box * 0.485 + away);
      const puff = p.prop(SMOKE, x, box * 1.5, box * 1.05, foot + h * 0.03);
      track(puff, [[opens - 40, { s: 0.1, o: 0 }], [opens, { o: 1 }, OUT], [opens + 350, { s: 1.1 }, SOFT], [opens + 1000, { s: 1.4, y: -h * 0.1, o: 0 }]]);
      const whole = p.prop(side < 0 ? sideSvg(0).replace('<svg ', '<svg style="transform:scaleX(-1)" ') : sideSvg(0), x, box * 0.95, box * 0.57, foot);
      p.scene.insertBefore(whole, puff);
      const far = side * (w * 0.6 + box);
      const go = opens + 1500 + index * 250;
      track(whole, [[opens + 100, { o: 0, s: 0.7 }], [opens + 200, { o: 1 }, OUT], [opens + 420, { s: 1.06 }], [opens + 540, { s: 1 }], [opens + 900, { r: 0 }, SOFT], [opens + 1100, { r: side * -5 }, SOFT], [opens + 1350, { r: 0 }], ...range(9, (step): Key => [go + step * 190, { x: (far * step) / 8, y: step % 2 ? -h * 0.012 : 0, r: step % 2 ? 2 : -2 }])]);
    }
    p.say('trumpet', 700);
    p.say('snare', 1500);
    p.say('squeak', ...range(7, (one) => saw + 200 + one * 270));
    p.voice('meow3', apart + 500);
    p.say('rumble', apart);
    p.say('boom', opens);
    p.say('jingle', opens + 400);
    p.voice('trill1', opens + 1300);
    p.voice('trill2', opens + 1700);
  }],
  show: { shapes: ['star', 'spark', 'paper'], colors: ['#ffe08a', '#e0405c', '#3f78d0', '#b08ae8'] },
};
export default day;
