/** Ice Cream Sandwich Day: two biscuits slide in from the sides, press, and the middle squeezes out; a heat wave, a line at a window, and the last sandwich is cut in seven with great care. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg, type Reach } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';

const HOLES = (cols: number, rows: number, w: number, h: number) => range(cols * rows, (one) => `<circle cx="${(((one % cols) + 0.500) / cols) * w}" cy="${((Math.floor(one / cols) + 0.500) / rows) * h}" r="2.600" fill="#2c1408"/>`).join('');

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, width, height } = b.box;
    const [chills, slides, presses, drops] = [150, 1000, 1900, 4300];
    const bite = width * 0.300;
    for (const tile of b.tiles) {
      const own = b.random();
      const third = tile.y < b.mid.y - height / 6 ? 0 : tile.y < b.mid.y + height / 6 ? 1 : 2;
      const cream = cover(tile, `inset:-1px;background:${['#ff9cb8', '#fff0cc', '#8c5438'][third]!}`);
      track(cream, [[chills + own * 350, { o: 0 }], [chills + own * 350 + 250, { o: 1 }]]);
      // Pressed from both sides, it goes the only two ways there are. In three goes.
      const up = tile.dy < 0 ? -1 : 1;
      const near = 1 - Math.abs(tile.dy) / (height / 2 + 1);
      const squeeze = [0.720, 0.420, 0.010].map((thin, step) => ({ thin, out: (step + 1) * height * 0.170 }));
      track(tile.el, [[presses, { x: 0 }], ...squeeze.flatMap(({ thin, out }, step): Key[] => { const at = presses + step * 640; const drip = own * b.size * step * 0.500; return [[at + 60, {}, OUT], [at + 330, { x: -tile.dx * (1 - thin), y: up * (out * (1.100 - near * 0.250) + drip), sx: thin + 0.060, sy: 1 + step * 0.260 }]]; }), [3900 + own * 120, {}, IN], [4500 + own * 200, { y: up * (b.view.height * 0.700 + height * 0.400) }]]);
    }
    for (const side of [-1, 1] as const) {
      const tall = height * 1.060;
      const wide = bite * 1.250;
      const x = side < 0 ? left - wide / 2 : right + wide / 2;
      const biscuit = b.prop(`<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M8 2 H52 Q58 2 58 10 V190 Q58 198 52 198 H8 Q2 198 2 190 V10 Q2 2 8 2 Z" fill="#6c3c20" stroke="#2c1408" stroke-width="3" vector-effect="non-scaling-stroke"/>${HOLES(3, 10, 60, 200)}</svg>`, x, b.mid.y, wide, tall);
      biscuit.style.zIndex = '6';
      const to = (thin: number) => side * (-width / 2 + (width * thin) / 2);
      track(biscuit, [[slides, { x: side * b.view.width * 0.600 }, OUT], [slides + 600, { x: side * 3 }], ...[0.720, 0.420, 0.010].flatMap((thin, step): Key[] => { const at = presses + step * 640; return [[at, { x: step ? to([0.720, 0.420][step - 1]!) : side * 3 }, SOFT], [at + 60, { x: (step ? to([0.720, 0.420][step - 1]!) : 0) + side * 8 }, OUT], [at + 330, { x: to(thin) }]]; }), [drops, { r: 0 }, SOFT], [drops + 200, { r: side * -4 }, IN], [drops + 900, { y: b.view.height, r: side * 24 }]]);
    }
    b.say('swish', slides + 100);
    b.say('stamp', slides + 560);
    b.say('squeak', ...range(3, (one) => presses + 60 + one * 640));
    b.say('splash', 4000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffb45c, #ffe8a4)');
    const [brings, cuts, gives] = [1600, 3000, 6200];
    // The air over the street is not quite still.
    const sun = p.prop(svg('0 0 100 100', `<g class="rays">${range(12, (one) => `<path d="M50 4 L56 20 H44 Z" fill="#fff4b0" transform="rotate(${one * 30} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="29" fill="#fffbd8"/>`), mid + Math.min(w * 0.340, h * 0.700), h * 0.340, h * 0.340, p.floor - h * 0.600);
    sun.querySelector('.rays')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], { duration: 10000 });
    (sun.querySelector('.rays') as SVGElement).style.transformOrigin = '50px 50px';
    p.prop('', mid, w, h * 0.200).style.background = 'linear-gradient(#e8c890, #d0a468)';
    for (const one of range(4, (index) => index)) { const haze = p.prop('<svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q12 0 25 5 T50 5 T75 5 T100 5 T125 5 T150 5 T175 5 T200 5" fill="none" stroke="#fff8d0" stroke-width="3" opacity="0.600" vector-effect="non-scaling-stroke"/></svg>', mid, w * 1.200, h * 0.030, p.floor - h * (0.210 + one * 0.045)); haze.firstElementChild!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-12.5%)' }], { duration: 1400 + one * 300, iterations: Infinity }); }
    // The window, and in it the one with the knife.
    const wide = Math.min(w * 0.900, h * 0.900);
    const L = '#3c2418';
    p.prop(svg('0 0 200 150', `<path d="M10 30 H190 V150 H10 Z" fill="#fff4e4" stroke="${L}" stroke-width="3"/><path d="M26 44 H174 V112 H26 Z" fill="#5c8ca8" stroke="${L}" stroke-width="3"/><path d="M10 118 H190 V150 H10 Z" fill="#8cd0c4" stroke="${L}" stroke-width="3"/>`), mid, wide, wide * 0.750, p.floor - h * 0.130).style.zIndex = '1';
    const tall = wide * 0.330;
    const counter = p.floor - h * 0.130 - wide * 0.180;
    const hat = '<path d="M13 9 H37 V3 H13 Z" fill="#fff" stroke="#3c2418" stroke-width="1.800" stroke-linejoin="round"/><path d="M11 3 C6 -8 20 -12 25 -8 C30 -12 44 -8 39 3 Z" fill="#fff" stroke="#3c2418" stroke-width="1.800" stroke-linejoin="round"/>';
    const seller = p.prop(catSitSvg(3, 'calm', 'up', { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hat}${catHold(catCoat(3), '', [[-1, [9, 50]], [1, [41, 50]]])}</svg>`), mid, tall * 0.780, tall, counter + tall * 0.020);
    seller.style.zIndex = '2';
    track(seller, [[brings - 600, { y: 0 }, SOFT], [brings - 250, { y: tall * 0.550 }, OUT], [brings + 200, { y: 0 }], [cuts - 301, { o: 1 }], [cuts - 300, { o: 0 }], [cuts + 3000, { o: 0 }], [cuts + 3001, { o: 1 }]]);
    p.prop(`<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">${range(10, (one) => `<path d="M${one * 20} 2 H${one * 20 + 20} V18 Q${one * 20 + 10} 32 ${one * 20} 18 Z" fill="${one % 2 ? '#fff' : '#f0607c'}" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, mid, wide * 1.080, wide * 0.170, p.floor - h * 0.130 - wide * 0.560).style.zIndex = '4';
    p.prop('', mid, wide * 0.900, wide * 0.160, p.floor - h * 0.130).style.cssText += `;background:#8cd0c4;border:2px solid ${L};border-top:0;z-index:3;box-sizing:border-box`;
    p.prop('', mid, wide * 0.980, h * 0.022, counter + h * 0.018).style.cssText += `;background:#c88c5c;border:2px solid ${L};z-index:3;box-sizing:border-box`;
    // Seven pieces, and it is one: every cut is measured twice.
    const pieces = 7;
    const long = wide * 0.780;
    const part = long / pieces;
    const deep = wide * 0.150;
    const slice = (one: number) => `<svg viewBox="0 0 28 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1 H28 V11 H0 Z M0 29 H28 V39 H0 Z" fill="#6c3c20"/><path d="M0 11 H28 V29 H0 Z" fill="#fff4dc"/><path d="M0 17 H28 V23 H0 Z" fill="#ff9cb8"/><circle cx="8" cy="6" r="1.600" fill="#2c1408"/><circle cx="20" cy="6" r="1.600" fill="#2c1408"/><circle cx="8" cy="34" r="1.600" fill="#2c1408"/><circle cx="20" cy="34" r="1.600" fill="#2c1408"/><path d="M0 1 H28 M0 39 H28${one === 0 ? ' M0.500 1 V39' : ''}${one === pieces - 1 ? ' M27.500 1 V39' : ''}" stroke="#2c1408" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
    // Seven in the line, and nobody pushes. It is too hot to push.
    const paints = [0, 2, 5, 1, 4, 6, 3];
    const room = Math.min(w * 0.980, h * 1.500);
    const face = Math.min((room / pieces) * 0.920, h * 0.170);
    const headX = (one: number) => mid + (one - 3) * (room / pieces);
    const headFoot = p.floor + face * 0.060;
    for (const one of range(pieces, (index) => index)) {
      const x = mid + (one - 3) * part;
      const bit = p.prop(slice(one), x, part + 0.600, deep, counter);
      bit.style.zIndex = '5';
      // The pieces that lie to the side of the knife make room for it.
      const apart = (one - 3) * part * 0.140;
      const goes = gives + [3, 2, 4, 1, 5, 0, 6].indexOf(one) * 190;
      const mouth = { x: headX(one) - x, y: headFoot - face * 0.700 - counter + deep / 2 };
      track(bit, [[brings, { y: tall * 0.500, o: 0 }], [brings + 1, { o: 1 }, OUT], [brings + 400, { y: 0 }], [cuts + 3000, { x: 0 }, OUT], [cuts + 3150, { x: apart }], [goes, { x: apart, y: 0, r: 0 }, OUT], [goes + 260, { x: (mouth.x + apart) / 2, y: -h * 0.060, r: one % 2 ? 90 : -90 }, IN], [goes + 560, { x: mouth.x, y: mouth.y, s: 0.900 }], [goes + 900, { s: 0.900 }], [goes + 960, { s: 0.450 }], [goes + 1250, { s: 0.450 }], [goes + 1300, { s: 0, o: 0 }]]);
      const mood = (html: string, from: number, to: number, keys: readonly Key[]) => { const head = p.prop(html, headX(one), face * 1.750 * SITTING, face * 1.750, p.floor + face * 0.740); head.style.zIndex = '6'; track(head, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
      const tongue = (catSitSvg(paints[one]!, 'calm')).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, '<path transform="translate(25 20) scale(1.300) translate(-15 -15)" d="M13.200 18.500 h3.600 v4 c0 2.400 -3.600 2.400 -3.600 0 Z" fill="#ff8ca0" stroke="#3c1418" stroke-width="0.700"/></svg>');
      mood(tongue, 0, brings + 300 + one * 40, range(5, (step): Key => [100 + step * 330 + one * 20, { sy: step % 2 ? 0.940 : 1.020 }, SOFT]));
      mood(catSitSvg(paints[one]!, 'scared'), brings + 300 + one * 40, goes + 540, [[brings + 420 + one * 40, { y: -face * 0.120 }, SOFT], [brings + 600 + one * 40, { y: 0 }], ...range(6, (step): Key => [cuts + 300 + step * 450, { x: (step - 2.500) * face * 0.030 }, SOFT])]);
      mood(catSitSvg(paints[one]!, 'happy'), goes + 540, 99999, [[goes + 600, { sy: 0.880 }, SOFT], ...range(5, (step): Key => [goes + 740 + step * 150, { sy: step % 2 ? 0.920 : 1.040 }, SOFT]), [goes + 1500, { sy: 1 }], [Math.max(goes + 1501, 9100), { r: 0 }, SOFT], [Math.max(goes + 1700, 9500), { r: one % 2 ? 8 : -8 }]]);
      p.say('pop', goes + 540);
    }
    const KNIFE = `<g transform="scale(0.560) translate(-15 -22)"><path d="M8 40 H22 V80 Q22 88 8 88 Z" fill="#e4ecf4" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M9 4 H21 V42 H9 Z" fill="#c8503c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/></g>`;
    // Three cuts with the one paw and three with the other: so the cat stays in its window. The body is behind the counter, the arms are over it.
    for (const hand of [-1, 1] as const) {
      const paw = [25 + hand * 17, 26] as const;
      const arms: Reach[] = [[hand, paw, [25 + hand * 20, 37]]];
      const body = p.prop(catSitSvg(3, 'calm', 'up', { front: hand < 0 ? 'right' : 'left', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hat}</svg>`), mid, tall * 0.780, tall, counter + tall * 0.020);
      const arm = p.prop(svg('0 0 50 64', catHold(catCoat(3), `<g transform="translate(${paw[0]} ${paw[1]})">${KNIFE}</g>`, arms)).replace('<svg ', '<svg overflow="visible" '), mid, tall * 0.780, tall, counter + tall * 0.020);
      const first = hand < 0 ? 0 : 3;
      const place = (one: number) => (one - 2.500) * part - ((hand * 17) / 64) * tall;
      const [from, until] = [hand < 0 ? cuts - 300 : cuts + 3 * 480 - 60, hand < 0 ? cuts + 3 * 480 - 60 : cuts + 3000];
      const keys: Key[] = [[from, { o: 0, x: hand < 0 ? 0 : place(3) - part * 0.300, y: 0 }], [from + 1, { o: 1 }, OUT], ...range(3, (step): Key[] => { const [at, x] = [cuts + (first + step) * 480, place(first + step)]; return [[at, { x: x - part * 0.180, y: -deep * 0.550 }, SOFT], [at + 130, { x: x + part * 0.180 }, SOFT], [at + 260, { x }, IN], [at + 350, { y: 0 }], [at + 390, { y: 0 }, OUT]]; }).flat(), [until - 1, { x: hand < 0 ? place(2) + part * 0.500 : 0 }], [until, { o: 0 }]];
      for (const [el, z] of [[body, '2'], [arm, '6']] as const) { el.style.zIndex = z; track(el, keys); }
    }
    p.say('tok', ...range(6, (one) => cuts + one * 480 + 345));
    p.voice('meow3', brings + 380);
    p.voice('smack', gives + 900, 1, 0.700);
    p.voice('smack', gives + 1600, 1.200, 0.700);
    p.voice('purr', 8600);
    p.say('hum', 200);
    if (!phone) p.say('cheep', 700);
  }],
  show: { shapes: ['dot', 'heart', 'drop'], colors: ['#ff9cb8', '#fff4dc', '#6c3c20', '#8cd0c4'] },
};
export default day;
