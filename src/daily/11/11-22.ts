/** Thank Your Pets Day: a dog and a cat play patty-cake over the tiles, and each clap folds two of them into nothing; woof on this side and meow on that, in turns, and in the middle a bowl with two names. */
import { IN, OUT, SOFT, dogSide, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const L = '#3c2c34';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A dog sitting, in the same 50 x 64 as the cat, with its arms where they are wanted. */
const DOG = (paint: number, arms: [number, [number, number]][], extra = '') => { const coat = dogCoat(paint); const legs = arms.map(([side]) => side); return `<svg viewBox="0 0 50 64" overflow="visible" aria-hidden="true"><path d="M10 56 C0 54 -2 46 3 41" fill="none" stroke="${coat.line}" stroke-width="7" stroke-linecap="round"/><path d="M10 56 C0 54 -2 46 3 41" fill="none" stroke="${coat.fur}" stroke-width="4" stroke-linecap="round"/><path d="M25 28 C12 28 7 44 8 54 C9 62 41 62 42 54 C43 44 38 28 25 28 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.700"/><ellipse cx="13" cy="58" rx="8" ry="4.500" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.600"/><ellipse cx="37" cy="58" rx="8" ry="4.500" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.600"/>${[-1, 1].filter((side) => !legs.includes(side)).map((side) => `<path d="M${25 + side * 9} 40 V57 C${25 + side * 9} 61 ${25 + side * 2} 61 ${25 + side * 2} 57 V44" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.600" stroke-linecap="round"/>`).join('')}${dogFace(25, 20, 13, coat)}${extra}${arms.length ? catHold(coat as never, '', arms as never) : ''}</svg>`; };

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const claps = 10;
    const [enter, first, beat] = [80, 900, 370];
    const cs = Math.min(width * 0.560, height * 0.460, 190);
    const foot = b.mid.y + cs * 0.520;
    // A clap high, a clap low, across, and once with your own. The squares in between do not stand a chance.
    const order = [...b.tiles].sort((one, two) => Math.abs(two.dx) + Math.abs(two.dy) - Math.abs(one.dx) - Math.abs(one.dy));
    for (const [one, tile] of order.entries()) {
      const at = first + Math.floor((one / order.length) * claps) * beat;
      const side = tile.dx < 0 ? -1 : 1;
      const lag = (one % 7) * 12;
      const meet = side < 0 ? 0.500 : -0.500;
      track(tile.el, [[at - 170 + lag, { x: 0, r: 0, sx: 1, o: 1 }, IN], [at + lag, { x: meet * b.size, r: side * 14, sx: 0.500 }, OUT], [at + 60 + lag, { sx: 0.600 }, IN], [at + 170 + lag, { sx: 0, o: 1 }], [at + 171 + lag, { o: 0 }]]);
      tile.el.style.zIndex = '2';
    }
    const gap = cs * 0.390;
    const dog = (arms: [number, [number, number]][]) => DOG(2, arms);
    const cat = (arms: [number, [number, number]][]) => catSitSvg(0, 'happy', 'up', { front: arms.length === 2 ? 'none' : 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(0), '', arms as never)}</svg>`);
    // Four hands to a round: high, low, and one's own twice. The cat is the dog's mirror, and would be hurt to hear it.
    const poses: [number, [number, number]][][] = [[[1, [47, 17]], [-1, [7, 40]]], [[1, [47, 40]], [-1, [7, 40]]], [[-1, [21, 38]], [1, [30, 38]]]];
    const turn = [0, 2, 1, 2];
    for (const side of [-1, 1]) for (const [one, arms] of poses.entries()) {
      const el = b.prop(side < 0 ? dog(arms) : cat(arms), b.mid.x + side * gap, foot - cs / 2, cs * 0.780, cs);
      el.style.zIndex = '6';
      const inner = el.querySelector('svg')!;
      if (side > 0) el.style.scale = '-1 1';
      const away = (side < 0 ? -1 : 1) * (width / 2 + b.view.width * 0.500 + cs);
      track(el, [[enter, { x: away, y: 0 }], ...range(4, (hop): Key => [enter + (hop + 1) * 150, { x: away * (1 - (hop + 1) / 4), y: hop % 2 ? 0 : -cs * 0.080 }, SOFT]), ...range(claps, (clap): Key[] => [[first + clap * beat - 90, { y: 0 }, IN], [first + clap * beat, { y: cs * 0.015 }, OUT]]).flat(), [first + claps * beat, { y: 0 }, IN], [first + claps * beat + 700, { x: 0, y: b.view.height }]]);
      const keys: Key[] = [];
      let was = -1;
      for (const [at, now] of [[0, 2] as const, ...range(claps, (clap) => [first + clap * beat - 80, turn[clap % 4]!] as const), [first + claps * beat - 80, 2] as const]) { const on = now === one ? 1 : 0; if (on === was) continue; if (was >= 0) keys.push([at - 1, { o: was }]); keys.push([at, { o: on }]); was = on; }
      track(inner, keys);
    }
    for (const clap of range(claps, (index) => index)) {
      const kind = turn[clap % 4]!;
      if (kind === 2) continue;
      const pop = b.prop(svg('0 0 60 60', range(8, (one) => { const [x, y] = [Math.cos(one * 0.785), Math.sin(one * 0.785)]; return `<path d="M${(30 + x * 13).toFixed(1)} ${(30 + y * 13).toFixed(1)} L${(30 + x * 26).toFixed(1)} ${(30 + y * 26).toFixed(1)}" stroke="#fcb43c" stroke-width="5" stroke-linecap="round"/>`; }).join('')), b.mid.x, foot - cs * (kind ? 0.390 : 0.740), cs * 0.340, cs * 0.340);
      pop.style.zIndex = '7';
      const at = first + clap * beat;
      track(pop, [[at, { o: 0, s: 0.300 }], [at + 10, { o: 1 }, OUT], [at + 170, { s: 1.200 }], [at + 280, { o: 0 }]]);
    }
    b.say('stamp', ...range(claps, (clap) => first + clap * beat));
    b.voice('trill', enter + 300, 1, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f8e0b4, #fcf0d4 72%)');
    const [woof, meow, comes, eats, thanks] = [600, 1300, 3600, 4700, 7400];
    p.prop('', mid, w * 1.020, h * 0.240).style.cssText += `;background:linear-gradient(#c89468, #b07c54);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    for (const side of [-1, 1]) { const frame = p.prop(svg('0 0 80 80', `<path d="M4 4 H76 V76 H4 Z" fill="#fff8ec" ${S}/>${side < 0 ? `<path d="M22 32 C14 26 14 50 24 50 H56 C66 50 66 26 58 32 C54 40 26 40 22 32 Z" fill="#8cbce4" ${S}/>` : `<circle cx="40" cy="42" r="18" fill="#e8747c" ${S}/><path d="M26 34 C36 44 46 28 56 38 M24 46 C36 56 44 38 57 50" fill="none" ${S}/>`}`), mid + side * (phone ? w * 0.270 : h * 0.520), h * 0.170, h * 0.170, p.floor - h * 0.620); frame.style.zIndex = '1'; }
    const foot = p.floor - h * 0.075;
    const tall = h * (phone ? 0.400 : 0.480);
    const apart = phone ? w * 0.260 : h * 0.460;
    const both = [
      { x: mid - apart, calm: DOG(0, []), loud: DOG(0, [], `<path d="M20 26 C20 34 30 34 30 26 Z" fill="#a43c4c" stroke="${L}" stroke-width="1.500"/>`), flip: false },
      { x: mid + apart, calm: catSitSvg(1, 'calm', 'up').replace('<svg ', '<svg overflow="visible" '), loud: catSitSvg(1, 'happy', 'up').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M21 25 C21 32 29 32 29 25 Z" fill="#a43c4c" stroke="${L}" stroke-width="1.500"/></svg>`), flip: true },
    ];
    const turns = [[woof, woof + 1500, woof + 2300], [meow, meow + 1300, meow + 2000]] as const;
    for (const [one, { x, calm, loud, flip }] of both.entries()) {
      const [quiet, calls] = [calm, loud].map((html) => { const el = p.prop(html, x, tall * 0.780, tall, foot); el.style.zIndex = '4'; if (flip) el.style.scale = '-1 1'; return el; });
      const mine = [...turns[one]!].sort((a, z) => a - z);
      const spans: [number, number][] = [...mine.map((at): [number, number] => [at, at + 420]), [thanks, 10000]];
      const keys = (on: number, off: number): Key[] => [[0, { o: off }], ...spans.flatMap(([from, to]): Key[] => [[from, { o: off }], [from + 1, { o: on }], ...(to < 10000 ? [[to, { o: on }], [to + 1, { o: off }]] as Key[] : [])])];
      const away = [comes + 900, thanks - 260];
      track(quiet!.querySelector('svg')!, keys(0, 1));
      track(calls!.querySelector('svg')!, keys(1, 0));
      const lean: Key[] = [[0, { y: 0, x: 0 }], ...mine.flatMap((at): Key[] => [[at, { y: 0 }, OUT], [at + 130, { y: -h * 0.030 }, IN], [at + 280, { y: 0 }]]), [away[0]!, { o: 1 }], [away[0]! + 1, { o: 0 }], [away[1]!, { o: 0 }], [away[1]! + 1, { o: 1 }], ...range(8, (beat): Key => [thanks + 200 + beat * 300, { r: beat % 2 ? 4 : -4 }, SOFT])];
      for (const el of [quiet!, calls!]) track(el, lean);
      // Heads down, side by side, and not one word for nearly three seconds.
      const long = h * (phone ? 0.330 : 0.480);
      const eater = p.prop((one ? sideSvg(1) : dogSide(0)).replace('<svg ', '<svg overflow="visible" '), mid + (one ? 1 : -1) * long * 0.620, long, long * 0.600, foot + h * 0.014);
      eater.style.zIndex = '4';
      if (one) eater.style.scale = '-1 1';
      track(eater, [[away[0]!, { o: 0, r: 0 }], [away[0]! + 1, { o: 1 }], [eats - 80, { r: 0 }, SOFT], ...range(12, (beat): Key => [eats + 60 + beat * 190, { r: beat % 2 ? 9 : 5 }, SOFT]), [away[1]!, { o: 1, r: 0 }], [away[1]! + 1, { o: 0 }]]);
      for (const [turn, at] of mine.entries()) {
        const size = h * (phone ? 0.100 : 0.115);
        const wide = size * 2.400;
        const cry = p.prop(`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#fff;border:3px solid ${L};border-radius:${size * 0.500}px;box-sizing:border-box;font:800 ${(size * 0.540).toFixed(1)}px/1 system-ui, sans-serif;color:${one ? '#6c5c94' : '#b06c34'}">${one ? 'Meow' : 'Woof'}</div>`, Math.max(wide / 2 + 4, Math.min(w - wide / 2 - 4, x + (turn - 1) * h * 0.060)), wide, size, foot - tall * 1.040 - turn * h * 0.030);
        cry.style.zIndex = '7';
        track(cry, [[at, { o: 0, s: 0.300 }], [at + 20, { o: 1 }, OUT], [at + 200, { s: 1.100 }, SOFT], [at + 330, { s: 1 }], [at + 620, { o: 1 }], [at + 850, { o: 0 }]]);
      }
    }
    const bw = h * (phone ? 0.270 : 0.340);
    const NAME = (x: number, text: string) => `<text x="${x}" y="54" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="17" fill="${L}">${text}</text>`;
    const bowl = p.prop(svg('0 0 200 76', `<ellipse cx="100" cy="18" rx="82" ry="14" fill="#7c4c3c" ${S}/><path class="food" d="M30 18 C44 4 60 10 74 4 C92 -4 112 0 128 5 C146 6 160 6 170 18 C150 30 50 30 30 18 Z" fill="#b4744c" ${S}/><path d="M18 18 C40 38 160 38 182 18 L194 66 C160 76 40 76 6 66 Z" fill="#5cb4c4" ${S}/>${NAME(58, 'WOOF')}<path d="M100 56 C92 50 92 43 96 43 C98 43 100 45 100 46 C100 45 102 43 104 43 C108 43 108 50 100 56 Z" fill="#fff"/>${NAME(143, 'MEOW')}`), mid, bw, bw * 0.380, foot + h * 0.040);
    bowl.style.zIndex = '6';
    track(bowl, [[comes, { y: -p.floor * 1.100, o: 1 }, IN], [comes + 450, { y: 0 }, OUT], [comes + 560, { y: -h * 0.030 }, IN], [comes + 680, { y: 0 }], ...range(10, (one): Key => [eats + 100 + one * 230, { x: one % 2 ? 2 : -2 }]), [thanks - 300, { x: 0 }]]);
    track(bowl.querySelector('.food')!, [[eats, { y: 0 }], ...range(8, (one): Key[] => [[eats + 150 + one * 300, { y: one * 2 }], [eats + 200 + one * 300, { y: (one + 1) * 2 }]]).flat(), [eats + 2500, { o: 1 }], [eats + 2560, { o: 0 }]]);
    for (const one of range(7, (index) => index)) { const heart = p.prop(svg('0 0 40 36', '<path d="M20 34 C4 22 2 12 9 7 C14 4 19 8 20 12 C21 8 26 4 31 7 C38 12 36 22 20 34 Z" fill="#f0748c" stroke="#3c2c34" stroke-width="2.600" stroke-linejoin="round"/>'), mid + (((one * 0.755) % 1) - 0.500) * apart * 2, h * 0.055, h * 0.050, foot - tall * 0.950); heart.style.zIndex = '7'; const at = thanks + 200 + one * 230; track(heart, [[at, { o: 0, y: h * 0.100, s: 0.400 }], [at + 200, { o: 1, s: 1 }, SOFT], [at + 1100, { y: -h * 0.140, o: 0 }]]); }
    for (const at of turns[0]) p.say('honk', at);
    for (const at of turns[1]) p.voice('meow4', at, 1, 0.500);
    p.say('clank', comes + 450);
    p.say('chomp', ...range(7, (one) => eats + 100 + one * 330));
    p.voice('purr', thanks + 200, 1, 0.650);
  }],
  show: { shapes: ['heart', 'paw', 'bone', 'fish'], colors: ['#f0748c', '#fcb43c', '#5cb4c4', '#c89468'] },
};
export default day;
