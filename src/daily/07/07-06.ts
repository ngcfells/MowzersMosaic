/** International Kissing Day: lip prints land on the tiles, which blush, swoon and fall over backward; a frog is kissed: a prince. The prince is kissed: a frog. They try once more: a cat. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const lips = (color: string) => svg('0 0 60 40', `<path d="M2 18 C12 14 16 4 24 4 C27 4 29 6 30 8 C31 6 33 4 36 4 C44 4 48 14 58 18 C50 32 40 37 30 37 C20 37 10 32 2 18 Z" fill="${color}"/><path d="M8 19 C18 22 24 17 30 20 C36 17 42 22 52 19" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity="0.700"/>`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const count = 9;
    const [first, each] = [400, 290];
    const colors = ['#e8305c', '#c82878', '#f0504c'];
    const size = Math.min(width * 0.340, height * 0.260, 130);
    const kisses = range(count, (one) => ({ at: first + one * each, x: left + width * (0.120 + ((one * 0.755 + 0.340) % 1) * 0.760), y: top + height * (0.080 + ((one * 0.570 + 0.300) % 1) * 0.840) }));
    for (const [index, { at, x, y }] of kisses.entries()) {
      const print = b.prop(lips(colors[index % 3]!), x, y, size, size * 0.667);
      print.style.zIndex = '6';
      const turn = ((index * 37) % 50) - 25;
      track(print, [[at - 200, { s: 2.200, o: 0, r: turn }], [at - 190, { o: 1 }, IN], [at, { s: 0.940 }, OUT], [at + 110, { s: 1.040 }, SOFT], [at + 220, { s: 1 }], [at + 700, { o: 1 }, IN], [at + 1050, { o: 0, y: -b.size * 0.500 }]]);
      b.voice('smack', at - 30, 0.900 + (index % 3) * 0.200, 0.450);
    }
    for (const tile of b.tiles) {
      const near = kisses.map((kiss) => ({ kiss, far: Math.hypot(tile.x - kiss.x, (tile.y - kiss.y) * 1.200) })).sort((one, two) => one.far - two.far)[0]!;
      const blush = near.kiss.at + 60 + near.far * 1.800;
      const face = cover(tile, 'inset:0;border-radius:18%;background:radial-gradient(circle at 26% 62%, #ff5c84, transparent 24%), radial-gradient(circle at 74% 62%, #ff5c84, transparent 24%), #ffc0d0', '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M9 17 q4 -5 8 0 M23 17 q4 -5 8 0 M15 27 q5 5 10 0" fill="none" stroke="#7c1c3c" stroke-width="2.800" stroke-linecap="round"/></svg>');
      track(face, [[blush, { o: 0 }], [blush + 220, { o: 1 }]]);
      const swoons = Math.max(blush + 550, 1500 + near.kiss.at * 0.700) + b.random() * 200;
      const side = b.random() < 0.500 ? -1 : 1;
      // A hand to the brow, so to speak, and over.
      track(tile.el, [[blush, { s: 1, r: 0, y: 0 }, OUT], [blush + 160, { s: 1.180 }, SOFT], [blush + 330, { s: 1 }, SOFT], [swoons, { r: side * -12 }, SOFT], [swoons + 220, { r: side * 14, y: -b.size * 0.150 }, IN], [swoons + 480, { r: side * 88, y: b.size * 0.300 }, OUT], [swoons + 580, { r: side * 80 }, IN], [swoons + 1150, { y: b.view.height - tile.y + b.size, r: side * 130 }]]);
    }
    b.voice('meow1', 1700, 1.400, 0.400);
    b.say('thud', 2600, 3100, 3600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffd8b8, #ffc4d4 55%, #8cc8b4 56%)');
    const span = Math.min(w, h * 1.600);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V34 C40 14 80 30 130 22 C190 6 250 32 310 20 C350 12 380 24 400 18 V60 Z" fill="#5c9c6c"/></svg>', mid, w, h * 0.150, p.floor - h * 0.400);
    p.prop('', mid, w, h * 0.410).style.background = 'linear-gradient(#7cc4b8, #3c8c94)';
    const reed = svg('0 0 40 120', '<path d="M12 118 C14 80 10 50 14 30 M26 118 C26 90 32 70 30 52" fill="none" stroke="#2c5c34" stroke-width="5" stroke-linecap="round"/><path d="M10 34 C10 24 11 10 14 6 C18 10 19 24 18 34 Z M26 54 C26 46 28 36 31 32 C34 36 35 46 34 54 Z" fill="#7c4c28" stroke="#3c2010" stroke-width="2"/><path d="M12 116 C4 92 2 76 -2 66 M28 116 C34 96 38 86 42 80" fill="none" stroke="#4c8c4c" stroke-width="5" stroke-linecap="round"/>');
    for (const [index, x] of (phone ? [-0.440, 0.450] : [-0.700, -0.520, 0.500, 0.660]).entries()) { const one = p.prop(reed, mid + x * span * (phone ? 1 : 0.900), h * 0.130, h * 0.390, p.floor - h * (index % 2 ? 0.020 : 0.120)); track(one, range(6, (each): Key => [each * 1900, { r: (each + index) % 2 ? 3 : -3 }, SOFT])); }
    const pad = p.prop(svg('0 0 200 50', '<path d="M100 24 L176 6 C196 14 200 24 196 30 C180 46 20 46 4 28 C0 14 40 4 100 4 C124 4 144 5 158 7 Z" fill="#5cac54" stroke="#1c4c28" stroke-width="3" stroke-linejoin="round"/><path d="M100 24 L20 18 M100 24 L60 40 M100 24 L140 40 M100 24 L70 7" stroke="#3c8440" stroke-width="2.600"/>'), mid, h * 0.620, h * 0.155, p.floor - h * 0.060);
    const seat = p.floor - h * 0.140;
    const L = '#1c3c1c';
    const frog = svg('0 0 100 90', `<path d="M14 84 C-4 74 4 48 26 52 M86 84 C104 74 96 48 74 52" fill="#5cb84c" stroke="${L}" stroke-width="3"/><path d="M16 62 C16 32 84 32 84 62 C86 80 68 86 50 86 C32 86 14 80 16 62 Z" fill="#6ccc54" stroke="${L}" stroke-width="3"/><path d="M30 70 C34 84 66 84 70 70 C64 60 36 60 30 70 Z" fill="#d8f0a8"/><circle cx="32" cy="30" r="14" fill="#6ccc54" stroke="${L}" stroke-width="3"/><circle cx="68" cy="30" r="14" fill="#6ccc54" stroke="${L}" stroke-width="3"/><circle cx="32" cy="29" r="8.500" fill="#fff"/><circle cx="68" cy="29" r="8.500" fill="#fff"/><circle cx="34" cy="30" r="4.500" fill="#17120f"/><circle cx="66" cy="30" r="4.500" fill="#17120f"/><path d="M28 54 Q50 68 72 54" fill="none" stroke="${L}" stroke-width="3.200" stroke-linecap="round"/><path d="M34 84 l-8 3 M42 86 l-3 3 M66 84 l8 3 M58 86 l3 3" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`);
    // He has practiced this pose for a hundred years, down there.
    const prince = svg('0 0 100 150', '<path d="M30 74 C14 92 10 122 14 144 H86 C90 122 86 92 70 74 Z" fill="#b8304c" stroke="#3c0c1c" stroke-width="3" stroke-linejoin="round"/><path d="M34 72 H66 L70 116 H30 Z" fill="#4c7cd0" stroke="#142850" stroke-width="3" stroke-linejoin="round"/><path d="M50 74 V114" stroke="#ffd84c" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M38 114 V144 M62 114 V144" stroke="#142850" stroke-width="15" stroke-linecap="round"/><path d="M38 116 V143 M62 116 V143" stroke="#f4ecdc" stroke-width="9.500" stroke-linecap="round"/><path d="M32 78 C14 84 14 100 32 104 M68 78 C86 82 92 70 88 56" fill="none" stroke="#142850" stroke-width="13" stroke-linecap="round"/><path d="M32 78 C14 84 14 100 32 104 M68 78 C86 82 92 70 88 56" fill="none" stroke="#4c7cd0" stroke-width="8" stroke-linecap="round"/><circle cx="88" cy="53" r="6" fill="#f4c8a0" stroke="#4c2810" stroke-width="2.600"/><circle cx="50" cy="46" r="25" fill="#f4c8a0" stroke="#4c2810" stroke-width="3"/><path d="M24 48 C18 22 34 14 50 16 C68 14 82 24 76 48 C72 40 70 34 62 30 C52 36 36 34 30 34 C28 38 26 42 24 48 Z" fill="#a86c2c" stroke="#4c2810" stroke-width="3" stroke-linejoin="round"/><path d="M34 18 V2 L42 9 L50 0 L58 9 L66 2 V18 Z" fill="#ffd84c" stroke="#7c5404" stroke-width="3" stroke-linejoin="round"/><circle cx="41" cy="48" r="3" fill="#24140c"/><circle cx="59" cy="48" r="3" fill="#24140c"/><path d="M36 41 q5 -4 9 -1 M55 40 q5 -3 9 1 M42 58 q9 7 17 -1" fill="none" stroke="#4c2810" stroke-width="2.600" stroke-linecap="round"/>');
    const [one, two, three] = [2100, 4600, 7000];
    const place = (art: string, wide: number, tall: number, from: number, to: number, sits: readonly Key[]) => {
      const thing = p.prop(art, mid, wide, tall, seat);
      thing.style.zIndex = '4';
      track(thing, [[from, { o: from ? 0 : 1, s: from ? 0.700 : 1 }], [from + 1, { o: 1 }, OUT], [from + 220, { s: from ? 1.120 : 1 }, SOFT], [from + 380, { s: 1 }], ...sits, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
    };
    const frogWide = h * 0.330;
    place(frog, frogWide, frogWide * 0.900, 0, one, [[700, { sy: 1 }, SOFT], [1000, { sy: 0.900 }, SOFT], [1300, { sy: 1 }, SOFT], [1800, { sy: 0.920 }]]);
    place(prince, h * 0.373, h * 0.560, one, two, [[one + 700, { r: 0 }, SOFT], [one + 1100, { r: -4 }, SOFT], [one + 1600, { r: 4 }, SOFT], [two - 100, { r: 0 }]]);
    place(frog, frogWide, frogWide * 0.900, two, three, [[two + 600, { sy: 1 }, SOFT], [two + 900, { sy: 0.860 }, SOFT], [two + 1200, { sy: 1 }, SOFT], [three - 300, { sy: 0.920 }]]);
    const cat = h * 0.440;
    place(catSitSvg(4, 'happy'), cat * 0.780, cat, three, 99999, [[three + 700, { r: 0 }, SOFT], ...range(4, (step): Key => [three + 1100 + step * 450, { r: step % 2 ? 5 : -5 }, SOFT])]);
    // The kiss comes flying: nobody saw from whom.
    for (const [index, at] of [one, two, three].entries()) {
      const side = index % 2 ? 1 : -1;
      const kiss = p.prop(`<svg viewBox="-24 0 108 40" aria-hidden="true" overflow="visible"><g class="wings" style="transform-origin:30px 10px"><path d="M10 12 C-4 -8 -22 -4 -22 8 C-20 18 -4 20 10 18 Z M50 12 C64 -8 82 -4 82 8 C80 18 64 20 50 18 Z" fill="#fff" stroke="#c88ca4" stroke-width="2"/></g>${lips('#e8305c').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`, mid, h * 0.210, h * 0.078, seat - h * (index === 1 ? 0.300 : 0.200));
      kiss.style.zIndex = '6';
      kiss.querySelector('.wings')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.4)' }, { transform: 'scaleY(1)' }], { duration: 220, iterations: Infinity });
      track(kiss, [[at - 1300, { x: side * (w * 0.500 + h * 0.150), y: -h * 0.260 }, SOFT], [at - 850, { x: side * span * 0.260, y: h * 0.020 }, SOFT], [at - 450, { x: side * span * 0.180, y: -h * 0.150 }, IN], [at - 60, { x: side * h * 0.040, y: 0, s: 1 }, OUT], [at, { s: 1.400 }], [at + 60, { o: 0 }]]);
      p.voice('smack', at - 60, 1, 0.800);
      const puff = p.prop(svg('0 0 120 110', '<path d="M22 86 C0 84 2 58 20 56 C10 34 34 22 46 32 C52 8 86 10 86 34 C108 28 118 54 102 64 C116 84 92 98 78 88 C68 104 40 102 36 88 Z" fill="#fff" stroke="#e8b4cc" stroke-width="3"/>'), mid, h * 0.560, h * 0.513, seat + h * 0.030);
      puff.style.zIndex = '5';
      puff.style.transformOrigin = '50% 55%';
      track(puff, [[at - 40, { s: 0.100, o: 0 }], [at - 39, { o: 1 }, OUT], [at + 170, { s: 1.050 }, SOFT], [at + 350, { s: 1.150, o: 1 }], [at + 700, { s: 1.400, o: 0 }]]);
      for (const star of range(7, (each) => each)) { const angle = (star / 7) * Math.PI * 2; const spark = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.400 7.600 L20 10 L12.400 12.400 L10 20 L7.600 12.400 L0 10 L7.600 7.600 Z" fill="#ffd84c"/></svg>', mid, h * 0.060, h * 0.060, seat - h * 0.180); spark.style.zIndex = '6'; spark.style.transformOrigin = '50% 50%'; track(spark, [[at, { s: 0 }, OUT], [at + 450, { s: 1.200, x: Math.cos(angle) * h * 0.330, y: Math.sin(angle) * h * 0.260, r: 90 }, IN], [at + 800, { s: 0 }]]); }
      p.say('pop', at + 40);
    }
    // That, everybody agrees, is the best so far; and nobody kisses anything any more.
    for (const [index, x] of [-0.200, 0.190, -0.080, 0.130].entries()) { const heart = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 34 C2 22 0 10 8 4 C14 0 19 4 20 9 C21 4 26 0 32 4 C40 10 38 22 20 34 Z" fill="#ff5c84" stroke="#8c1c3c" stroke-width="2.600"/></svg>', mid + x * h, h * 0.070, h * 0.063, seat - h * 0.330); heart.style.zIndex = '5'; track(heart, [[three + 900 + index * 350, { s: 0 }, OUT], [three + 1150 + index * 350, { s: 1 }, SOFT], [three + 1900 + index * 350 > 9990 ? 9990 : three + 1900 + index * 350, { y: -h * 0.140, o: 0.200 }]]); }
    track(pad, range(8, (each): Key => [each * 1300, { r: each % 2 ? 0.800 : -0.800 }, SOFT]));
    p.say('honk', 800, two + 700);
    p.say('trumpet', one + 350);
    p.voice('meow4', three + 500);
    p.voice('purr', three + 1300);
  }],
  show: { shapes: ['heart', 'star', 'leaf'], colors: ['#e8305c', '#ff9cb8', '#6ccc54', '#ffd84c'] },
};
export default day;
