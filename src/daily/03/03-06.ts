/** Frozen Food Day: the board is a tray of ice cubes that is twisted and knocked out; from inside the freezer, a village waves at the cat that opens it. */
import { IN, OUT, SOFT, cover, headSvg, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, bottom } = b.box;
    const tray = b.prop('', b.mid.x, b.mid.y, width + 14, height + 14, true);
    const [twist, knocks] = [2300, [3150, 3550]] as const;
    tray.style.cssText += `;border-radius:12px;background:repeating-linear-gradient(90deg, #4a94c4 0 2px, transparent 2px ${b.size}px) 7px 0, repeating-linear-gradient(#4a94c4 0 2px, transparent 2px ${b.size}px) 0 7px, #7ac0e6;box-shadow:inset 0 0 0 7px #5cabd6`;
    // Bent one way, bent the other, and knocked on the table.
    const bend: Key[] = [[twist, { r: 0 }, SOFT], [twist + 200, { r: 2.5 }, SOFT], [twist + 420, { r: -2.5 }, SOFT], [twist + 620, { r: 0 }], ...knocks.flatMap((at): Key[] => [[at - 180, { y: 0 }, OUT], [at - 80, { y: -16 }, IN], [at, { y: 6 }], [at + 90, { y: 0 }]])];
    track(tray, [[200, { o: 0 }], [600, { o: 1 }], ...bend, [4500, {}, IN], [5100, { y: b.view.height }]]);
    for (const tile of b.tiles) {
      const cold = 300 + ((tile.col / b.cols + (b.rows - tile.row) / b.rows) / 2) * 1500 + b.random() * 160;
      const ice = cover(tile, 'inset:5%;border-radius:20%;background:linear-gradient(135deg, #ffffffee, #c4e6f7dd 45%, #9fd2eedd);box-shadow:inset 0 0 0 1.5px #ffffff, 0 0 0 1px #5c9ac0', '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M7 14 L13 7 M7 20 L10 17" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/></svg>');
      track(ice, [[cold, { o: 0 }], [cold + 280, { o: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[2100, { o: 1 }], [2350, { o: 0 }]]);
      // The whole tray turns about its middle, so a cube goes with it.
      const turned = (angle: number) => { const a = (angle * Math.PI) / 180; return { x: tile.dx * Math.cos(a) - tile.dy * Math.sin(a) - tile.dx, y: tile.dx * Math.sin(a) + tile.dy * Math.cos(a) - tile.dy, r: angle }; };
      const first = b.random() < 0.45;
      const out = knocks[first ? 0 : 1];
      const go = out + 20 + b.random() * 140;
      const floor = bottom - b.size * (0.2 + b.random() * 0.9) - tile.y;
      const x = (b.random() - 0.5) * width * 0.5;
      const fall = 260 + 380 * Math.sqrt((bottom - tile.y) / height);
      track(tile.el, [[twist, turned(0), SOFT], [twist + 200, turned(2.5), SOFT], [twist + 420, turned(-2.5), SOFT], [twist + 620, turned(0)], ...(first ? [] : [[knocks[0] - 80, { y: -16 }, IN], [knocks[0], { y: 6 }], [knocks[0] + 90, { y: 0 }]] as Key[]), [go, { y: 0 }, OUT], [go + 110, { y: -b.size * 0.9, s: 1.1, r: x > 0 ? 25 : -25 }, IN], [go + 110 + fall, { x: x * 0.7, y: floor, s: 1, r: x }, OUT], [go + 200 + fall, { x: x * 0.85, y: floor - b.size * 0.8 }, IN], [go + 300 + fall, { x, y: floor }], [Math.max(4500, go + 310 + fall), {}, IN], [5150, { x: x * 2 + (x > 0 ? 1 : -1) * b.view.width * 0.9, r: x * 4 }]]);
    }
    b.say('candle', 400);
    b.say('crackle', 700, 1300, twist, twist + 300);
    b.say('stomp', ...knocks);
    b.say('rattle', knocks[0] + 400, knocks[1] + 400);
    b.say('skate', 4600);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#16243f, #22395c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    // From inside: beyond the door there is a kitchen, and somebody who is hungry.
    const [opens, shuts] = [1300, 8300];
    const kitchen = p.prop('<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H200 V120 H0 Z" fill="#ffe9c0"/><path d="M0 84 H200 V120 H0 Z" fill="#d9a878"/><path d="M12 10 H60 V44 H12 Z" fill="#c9e6f3" stroke="#a5744a" stroke-width="3"/><path d="M150 0 V20" stroke="#8a5c3a" stroke-width="2"/><path d="M138 32 L144 20 H156 L162 32 Z" fill="#d9583a"/></svg>', mid, w, h * 1.25);
    track(kitchen, [[opens, { o: 0 }], [opens + 500, { o: 1 }], [shuts + 200, {}], [shuts + 700, { o: 0 }]]);
    const big = Math.min(w * 0.72, h * 0.7);
    const face = p.prop(headSvg(0, 'calm'), mid, big, big * 0.87, p.floor - h * 0.26);
    const glad = p.prop(headSvg(0, 'happy'), mid, big, big * 0.87, p.floor - h * 0.26);
    const sees = 5000;
    track(face, [[opens, { o: 0, x: w * 0.2 }], [opens + 500, { o: 1 }, OUT], [opens + 1000, { x: 0 }, SOFT], [opens + 1900, { s: 1.06, r: -5 }, SOFT], [opens + 2900, { s: 1.12, r: 5 }, SOFT], [sees, { r: 0, s: 1.16 }], [sees + 1, { o: 0 }]]);
    track(glad, [[sees, { o: 0, s: 1.16 }], [sees + 1, { o: 1 }, OUT], [sees + 200, { s: 1.22 }, SOFT], [sees + 500, { s: 1.14 }], [shuts, {}, SOFT], [shuts + 500, { o: 0 }]]);
    const coat = catCoat(0);
    const thick = big * 0.26;
    const paw = p.prop(reach(coat.fur, coat.line, Math.round(((h * 0.75) / thick) * 40)), mid + Math.min(big * 0.56, w * 0.32), thick, h * 0.75, p.floor + h * 0.3);
    track(paw, [[sees + 500, { y: h, r: 0 }, OUT], [sees + 900, { y: 0 }], ...range(6, (beat): Key => [sees + 1050 + beat * 260, { r: beat % 2 ? 9 : -9 }, SOFT]), [sees + 2700, {}, IN], [sees + 3050, { y: h }]]);
    // The walls of the freezer round it, all over frost, and the door that swings to.
    const wall = Math.min(w * 0.11, h * 0.14);
    for (const side of [-1, 1]) p.prop(`<svg viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true"><path d="${side < 0 ? 'M0 0 H26 C32 20 22 40 30 60 C24 90 34 110 26 140 C32 160 24 180 34 200 H0 Z' : 'M40 0 H14 C8 20 18 40 10 60 C16 90 6 110 14 140 C8 160 16 180 6 200 H40 Z'}" fill="#dff1fb" stroke="#a9cfe4" stroke-width="2"/></svg>`, side < 0 ? wall / 2 : w - wall / 2, wall, h * 1.25);
    const door = p.prop('<div style="position:absolute;inset:0;background:linear-gradient(90deg, #16243f, #2c466e)"></div>', mid, w, h * 1.25);
    door.style.transformOrigin = '0 50%';
    track(door, [[opens, { ry: 0 }, SOFT], [opens + 900, { ry: -92 }], [opens + 901, { o: 0 }], [shuts - 1, {}], [shuts, { o: 1 }, SOFT], [shuts + 700, { ry: 0, o: 0.85 }]]);
    p.prop('<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 V30 C50 10 90 26 140 22 C200 14 240 34 290 22 C330 12 370 24 400 18 V80 Z" fill="#f4faff"/><path d="M0 80 V52 C80 40 140 56 220 48 C290 42 340 56 400 46 V80 Z" fill="#dcebf6"/></svg>', mid, w, h * 0.25);
    const foot = p.floor - h * 0.11;
    // The village is built of what people keep in there.
    const goods: readonly [number, number, number, string][] = [
      [0.18, 0.25, 0.92, '<path d="M8 100 V24 L20 10 H72 L84 24 V100 Z" fill="#6fbf6b" stroke="#24502c" stroke-width="2.6" stroke-linejoin="round"/><g fill="#dff5c4" stroke="#24502c" stroke-width="1.6"><circle cx="34" cy="38" r="7"/><circle cx="46" cy="34" r="7"/><circle cx="58" cy="38" r="7"/></g>'],
      [0.4, 0.18, 1.02, '<path d="M6 100 V46 C6 18 86 18 86 46 V100 Z" fill="#f3a5c0" stroke="#7a3050" stroke-width="2.6"/><path d="M6 50 C20 62 26 44 40 56 C52 64 62 46 86 54" fill="none" stroke="#fff" stroke-width="7"/>'],
      [0.64, 0.22, 0.9, '<path d="M8 100 V34 H84 V100 Z" fill="#f0b04a" stroke="#7a4a14" stroke-width="2.6"/><path d="M2 36 L46 10 L90 36 Z" fill="#ffffff" stroke="#7a4a14" stroke-width="2.6" stroke-linejoin="round"/>'],
      [0.85, 0.2, 1, '<path d="M10 100 V30 H82 V100 Z" fill="#7ab4e6" stroke="#24446b" stroke-width="2.6"/><path d="M6 32 C20 16 72 16 86 32 Z" fill="#ffffff" stroke="#24446b" stroke-width="2.6"/>'],
    ];
    const houseW = Math.min(w * 0.2, h * 0.3);
    const wake = opens + 1200;
    for (const [index, [x, tall, s, shape]] of goods.entries()) {
      const high = h * tall;
      const lamp = (color: string) => svg('0 0 92 100', `${shape}<path d="M38 100 V78 C38 70 54 70 54 78 V100 Z" fill="#5c3a28"/><path d="M18 60 h14 v14 h-14 Z M60 60 h14 v14 h-14 Z" fill="${color}" stroke="#ffffff" stroke-width="2.4"/>`).replace('<svg ', '<svg preserveAspectRatio="none" ');
      const at = { x: w * x, wide: houseW * s };
      p.prop(lamp('#2c3a5c'), at.x, at.wide, high, foot + (index % 2) * h * 0.02);
      const lit = p.prop(lamp('#ffe27a'), at.x, at.wide, high, foot + (index % 2) * h * 0.02);
      track(lit, [[wake + index * 260, { o: 0 }], [wake + 80 + index * 260, { o: 1 }]]);
      p.say('candle', wake + index * 260);
    }
    const small = Math.min(w * 0.11, h * 0.13);
    range(6, (index) => {
      const x = w * (0.13 + index * 0.148);
      const own = p.prop(svg('0 0 40 50', `<path d="M10 48 C8 32 32 32 30 48 Z" fill="${['#d9583a', '#5c8ad4', '#6b9a4a'][index % 3]}" stroke="#2c2a36" stroke-width="2"/>${catFace(20, 24, 11.5, catCoat([5, 1, 2, 4, 0, 3][index]!), 'happy')}<path d="M9 18 C9 4 31 4 31 18 Z" fill="${['#5c8ad4', '#d9583a', '#f0b04a'][index % 3]}" stroke="#2c2a36" stroke-width="2"/><circle cx="20" cy="6" r="3.4" fill="#fff" stroke="#2c2a36" stroke-width="1.4"/>`), x, small, small * 1.25, p.floor - h * (0.02 + (index % 2) * 0.03));
      const arm = document.createElement('div');
      arm.style.cssText = 'position:absolute;left:66%;top:38%;width:22%;height:40%;transform-origin:20% 100%';
      arm.innerHTML = '<svg viewBox="0 0 10 20" aria-hidden="true"><path d="M3 19 L6 4" stroke="#2c2a36" stroke-width="6" stroke-linecap="round"/><path d="M3 19 L6 4" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/></svg>';
      own.append(arm);
      const at = wake + 700 + index * 170;
      track(own, [[at, { y: small * 1.7 }, OUT], [at + 260, { y: 0 }], ...range(12, (beat): Key => [at + 500 + beat * 330, { y: beat % 2 ? 0 : -small * 0.1 }, SOFT])]);
      track(arm, range(26, (beat): Key => [at + 400 + beat * 170, { r: beat % 2 ? 34 : -14 }, SOFT]));
    });
    range(24, (index) => {
      const flake = p.prop('', p.random() * w, 4 + (index % 3) * 2, 4 + (index % 3) * 2, p.floor - h * 1.1);
      flake.style.cssText += ';background:#ffffff;border-radius:50%';
      const at = opens + p.random() * 3000;
      track(flake, [[at, { o: 0 }], [at + 50, { o: 0.9 }], [at + 3400, { y: h * 1.1, x: (p.random() - 0.5) * w * 0.2 }], [at + 3500, { o: 0 }]]);
    });
    p.say('servo', opens);
    p.say('gust', opens + 300);
    p.voice('meow2', sees);
    p.say('jingle', sees + 700);
    p.voice('trill2', sees + 1500);
    p.say('thud', shuts + 650);
  }],
  show: { shapes: ['flake', 'spark', 'dot'], colors: ['#ffffff', '#9fd2ee', '#ffe27a', '#6fbf6b'] },
};
export default day;
