/** Dot Day: the tiles shrink to dots, and the dots roll to one spot and are one dot; one dot is framed, a second beside it, and stepping back they are the eyes of a cat. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catHeadSvg } from '../../ui/pets';

const L = '#2c2834';
const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [shrinks, rolls, grown] = [100, 1300, 3900];
    const tones = ['#f0506c', '#f8a43c', '#4c9ce0', '#5cb86c', '#a470d0', '#f8d44c'];
    const spot = { x: b.mid.x, y: bottom - height * 0.260 };
    const sorted = b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.x - spot.x, tile.y - spot.y) })).sort((one, two) => one.far - two.far);
    for (const [index, { tile }] of sorted.entries()) {
      const own = b.random();
      const at = shrinks + own * 700;
      const dot = cover(tile, `inset:0;border-radius:50%;background:${tones[Math.floor(own * 600) % 6]!}`);
      track(dot, [[at, { s: 1.300, o: 0 }], [at + 200, { s: 0.900, o: 1 }, SOFT], [at + 420, { s: 0.420 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.400)' }], { delay: at, duration: 260, fill: 'both' }));
      // First down, as marbles do, and then along to where the floor is lowest.
      const go = rolls + (index / sorted.length) * 1700;
      const [dx, dy] = [spot.x - tile.x, spot.y - tile.y];
      track(tile.el, [[go, { x: 0, y: 0 }, IN], [go + 420, { x: dx * 0.450, y: dy * 0.800 }, OUT], [go + 760, { x: dx, y: dy }], [go + 790, { o: 0 }]]);
    }
    // They are made welcome. It is one dot now, and quite a big one.
    const big = Math.min(width * 0.560, height * 0.420);
    const one = b.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#f0506c"/><path d="M20 38 C24 24 34 17 44 15" fill="none" stroke="#ffb4c0" stroke-width="7" stroke-linecap="round"/></svg>', spot.x, spot.y, big);
    one.style.zIndex = '6';
    one.style.transformOrigin = '50% 50%';
    track(one, [[rolls + 600, { s: 0, o: 1 }], ...range(12, (step): Key => { const part = (step + 1) / 12; return [rolls + 650 + part * 1850, { s: Math.sqrt(part) * (step % 2 ? 1 : 1.050) }, SOFT]; }), [grown, { s: 1, y: 0, sx: 1, sy: 1 }, SOFT], [grown + 180, { sy: 0.820, sx: 1.120, y: big * 0.090 }, OUT], [grown + 480, { sy: 1.060, sx: 0.960, y: -height * 0.300 }, IN], [grown + 780, { sy: 1, sx: 1, y: 0 }], [grown + 850, { sy: 0.800, sx: 1.140, y: big * 0.100 }, OUT], [5500, { sy: 1.100, sx: 0.940, y: -b.view.height - big }]]);
    b.say('pop', shrinks + 200, shrinks + 500);
    b.say('rattle', rolls + 200, rolls + 900, rolls + 1500);
    b.say('bubble', rolls + 800, rolls + 1700);
    b.say('hop', grown + 200, grown + 860);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A white room and a picture in it. To see all of it one has to walk back; we begin with one's nose on the glass.
    p.sky('linear-gradient(#f4f0ec, #e4dcd4)');
    const [first, frame, second, frames, backs, blinks] = [500, 1000, 2100, 2600, 4000, 6500];
    const tall = h * (phone ? 0.560 : 0.660);
    const wide = Math.min(w * 0.900, tall * 1.180);
    const foot = p.floor - h * 0.260;
    const room = document.createElement('div');
    room.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;z-index:1`;
    p.scene.append(room);
    const add = (html: string, x: number, pw: number, ph: number, base: number, z: string) => { const one = p.prop(html, x, pw, ph, base); one.style.zIndex = z; room.append(one); return one; };
    const eyeY = foot - tall * 0.500;
    const eyeX = wide * 0.190;
    const zoom = phone ? 2.100 : 3;
    room.style.transformOrigin = `${mid.toFixed(1)}px ${eyeY.toFixed(1)}px`;
    room.animate([{ transform: `scale(${zoom})`, offset: 0 }, { transform: `scale(${zoom})`, offset: backs / 10000, easing: 'ease-in-out' }, { transform: 'scale(1)', offset: (backs + 1900) / 10000 }, { transform: 'scale(1)', offset: 1 }], { duration: 10000, fill: 'both' });
    add('', mid, w * 1.050, h * 0.200, p.floor + h * 0.010, '1').style.cssText += `;background:#b88c64;border-top:3px solid ${L};box-sizing:border-box`;
    // The great work. Nobody has seen anything of it but two dots, till now.
    const picture = add(`<svg viewBox="0 0 236 200" preserveAspectRatio="none" aria-hidden="true"><path d="M3 3 H233 V197 H3 Z" fill="#c89c4c" stroke="${L}" stroke-width="4"/><path d="M14 14 H222 V186 H14 Z" fill="#fdfaf4" stroke="${L}" stroke-width="3"/></svg>`, mid, wide * 1.060, tall * 1.060, foot + tall * 0.030, '2');
    track(picture, [[backs - 1, { o: 0 }], [backs + 300, { o: 0 }, SOFT], [backs + 1100, { o: 1 }]]);
    const cat = add(svg('0 0 200 200', `<path d="M46 88 L38 18 L84 52 M154 88 L162 18 L116 52" fill="#f8b45c" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="100" cy="104" rx="70" ry="62" fill="#f8b45c" stroke="${L}" stroke-width="6"/><path d="M100 44 V66 M82 46 L86 64 M118 46 L114 64" stroke="#d8783c" stroke-width="8" stroke-linecap="round"/><path d="M91 118 H109 L100 128 Z" fill="#f08ca0" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M100 128 V134 M100 134 C96 144 84 144 80 136 M100 134 C104 144 116 144 120 136" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M54 116 L16 108 M54 126 L18 132 M146 116 L184 108 M146 126 L182 132" stroke="${L}" stroke-width="3.600" stroke-linecap="round"/>`), mid, tall * 0.940, tall * 0.940, eyeY + tall * 0.470, '3');
    track(cat, [[backs + 200, { o: 0 }, SOFT], [backs + 1300, { o: 1 }]]);
    const dotSize = tall * 0.150;
    for (const [index, side] of ([-1, 1] as const).entries()) {
      const at = index ? second : first;
      const x = mid + side * eyeX * (phone ? 0.860 : 0.900);
      // Each had a small frame of its own, with a label nobody read.
      const own = add(`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M3 3 H97 V97 H3 Z" fill="#fff" stroke="${L}" stroke-width="5"/><path d="M12 12 H88 V88 H12 Z" fill="#fdfaf4" stroke="#c89c4c" stroke-width="5"/></svg>`, x, dotSize * 1.900, dotSize * 1.900, eyeY + dotSize * 0.950, '4');
      const hangs = index ? frames : frame;
      track(own, [[hangs - 350, { y: -h * 0.400, o: 0 }], [hangs - 349, { o: 1 }, OUT], [hangs, { y: 0, r: 0 }], [hangs + 120, { r: 5 }, SOFT], [hangs + 260, { r: -3 }, SOFT], [hangs + 400, { r: 0 }], [backs, { o: 1 }, SOFT], [backs + 700, { o: 0 }]]);
      const dot = add(`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${L}"/><circle class="light" cx="36" cy="34" r="12" fill="#fff" opacity="0"/></svg>`, x, dotSize, dotSize, eyeY + dotSize * 0.500, '5');
      track(dot, [[at, { s: 0, o: 1 }, OUT], [at + 180, { s: 1.250 }, SOFT], [at + 330, { s: 1, sy: 1 }], ...[blinks, blinks + 1500].flatMap((time): Key[] => [[time, { sy: 1 }, IN], [time + 90, { sy: 0.080 }, OUT], [time + 210, { sy: 1 }]]), [blinks + 700, { x: 0 }]].sort((one, two) => (one[0] as number) - (two[0] as number)) as Key[]);
      dot.querySelector('.light')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: backs + 1500, duration: 300, fill: 'both' });
      p.say('pop', at);
      p.say('tok', hangs);
    }
    // Two who came for the biscuits. They saw it too.
    const paints = phone ? [1, 3] : [1, 3, 4];
    for (const [index, paint] of paints.entries()) {
      const size = h * 0.200;
      const x = mid + (index - (paints.length - 1) / 2) * h * (phone ? 0.260 : 0.360);
      const from = backs + 900 + index * 180;
      const jump = blinks + 120;
      for (const mood of ['calm', 'happy'] as const) { const head = p.prop(catHeadSvg(paint, mood), x, size, size * 0.867, p.floor + h * 0.020); head.style.zIndex = '6'; if (mood === 'calm') track(head, [[from, { y: h * 0.300 }, OUT], [from + 400, { y: 0 }], [from + 700, { r: 0 }, SOFT], [from + 1000, { r: -10 }], [jump, { r: 0, o: 1 }], [jump + 1, { o: 0 }]]); else track(head, [[jump, { o: 0 }], [jump + 1, { o: 1 }, OUT], [jump + 160, { y: -h * 0.080 }, IN], [jump + 340, { y: 0 }], ...range(7, (one): Key => [jump + 800 + one * 330 + index * 40, { r: one % 2 ? 7 : -7 }, SOFT])]); }
    }
    p.say('swish', backs + 300);
    p.voice('meow4', backs + 1700, 1, 0.400);
    p.say('squeak', blinks);
    p.voice('trill1', blinks + 350);
    p.voice('purr', blinks + 1700);
  }],
  show: { shapes: ['dot', 'star', 'heart'], colors: ['#f0506c', '#f8a43c', '#4c9ce0', '#5cb86c'] },
};
export default day;
